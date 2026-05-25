import cron from 'node-cron';
import { config } from './config';
import { placeCall } from './caller';

function ts(): string {
  return new Date().toISOString();
}

async function runCall(): Promise<void> {
  console.log(`[${ts()}] Placing call to ${config.targetPhone}...`);
  try {
    const result = await placeCall();
    console.log(`[${ts()}] Call accepted by Zvonok (HTTP ${result.httpStatus}):`, result.body);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[${ts()}] Call failed: ${message}`);
  }
}

async function main(): Promise<void> {
  if (process.argv.includes('--once')) {
    await runCall();
    return;
  }

  if (!cron.validate(config.cronSchedule)) {
    throw new Error(`Invalid CRON_SCHEDULE: "${config.cronSchedule}"`);
  }

  console.log(`[${ts()}] Cron call service starting`);
  console.log(`  target:   ${config.targetPhone}`);
  console.log(`  schedule: ${config.cronSchedule}`);
  console.log(`  timezone: ${config.cronTz}`);

  cron.schedule(config.cronSchedule, runCall, { timezone: config.cronTz });

  const shutdown = (signal: string): void => {
    console.log(`[${ts()}] Received ${signal}, exiting.`);
    process.exit(0);
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  console.log(`[${ts()}] Service running. Press Ctrl+C to stop.`);
}

main().catch((err) => {
  console.error(`[${ts()}] Fatal:`, err instanceof Error ? err.message : err);
  process.exit(1);
});
