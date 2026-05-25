import dotenv from 'dotenv';

dotenv.config();

function required(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === '') {
    throw new Error(`Missing required env var: ${name}. See .env.example.`);
  }
  return value.trim();
}

function optional(name: string, fallback: string): string {
  const value = process.env[name];
  return value && value.trim() !== '' ? value.trim() : fallback;
}

export interface Config {
  zvonok: {
    publicKey: string;
    campaignId: string;
  };
  targetPhone: string;
  cronSchedule: string;
  cronTz: string;
}

export const config: Config = {
  zvonok: {
    publicKey: required('ZVONOK_PUBLIC_KEY'),
    campaignId: required('ZVONOK_CAMPAIGN_ID'),
  },
  targetPhone: required('TARGET_PHONE'),
  cronSchedule: optional('CRON_SCHEDULE', '0 9 * * *'),
  cronTz: optional('CRON_TZ', 'Europe/Moscow'),
};
