import { config } from './config';

const ZVONOK_CALL_ENDPOINT =
  'https://zvonok.com/manager/cabapi_external/api/v1/phones/call/';

export interface ZvonokCallResult {
  httpStatus: number;
  body: unknown;
}

export async function placeCall(
  phone: string = config.targetPhone,
): Promise<ZvonokCallResult> {
  const url = new URL(ZVONOK_CALL_ENDPOINT);
  url.searchParams.set('public_key', config.zvonok.publicKey);
  url.searchParams.set('campaign_id', config.zvonok.campaignId);
  url.searchParams.set('phone', phone);

  const response = await fetch(url, { method: 'GET' });
  const raw = await response.text();

  let body: unknown = raw;
  try {
    body = JSON.parse(raw);
  } catch {
    // Zvonok occasionally returns plain text on errors; keep the raw body.
  }

  if (!response.ok) {
    throw new Error(
      `Zvonok API call failed: HTTP ${response.status} — ${raw}`,
    );
  }

  return { httpStatus: response.status, body };
}
