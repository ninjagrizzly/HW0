# HW0 — Local cron call service

Local TypeScript service that places a **flash call** (ring-and-hangup, no audio)
to a configured phone number on a cron schedule via
[Zvonok.com](https://zvonok.com) — a Russia-friendly telephony provider.

## How it works

- A single Node process holds the cron schedule via [`node-cron`](https://www.npmjs.com/package/node-cron).
- At each tick, it issues a GET request to Zvonok's
  `cabapi_external/api/v1/phones/call/` endpoint, which initiates the call.
- The recipient's phone rings once and the call ends — useful as a daily
  reminder/wake-up ping.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment:
   ```bash
   cp .env.example .env
   # then edit .env
   ```
   Fill in:
   - `ZVONOK_PUBLIC_KEY` — API key from the Zvonok personal cabinet.
   - `ZVONOK_CAMPAIGN_ID` — a pre-configured "flash call" campaign in your
     Zvonok cabinet.
   - `TARGET_PHONE` — destination number in international format **without
     the leading `+`** (e.g. `79991234567`).

3. Build and start:
   ```bash
   npm run build
   npm start
   ```
   Or run directly with `ts-node`:
   ```bash
   npm run dev
   ```

## Triggering a single call (for testing)

```bash
npm run call:once
```

This runs the service once, places one call, and exits.

## Configuration reference

| Variable             | Description                                              | Default          |
| -------------------- | -------------------------------------------------------- | ---------------- |
| `ZVONOK_PUBLIC_KEY`  | Zvonok API key                                           | _required_       |
| `ZVONOK_CAMPAIGN_ID` | Campaign ID from your Zvonok cabinet                     | _required_       |
| `TARGET_PHONE`       | Destination phone, e.g. `79991234567`                    | _required_       |
| `CRON_SCHEDULE`      | 5-field cron expression                                  | `0 9 * * *`      |
| `CRON_TZ`            | IANA timezone for the schedule                           | `Europe/Moscow`  |

## Project layout

```
src/
  config.ts   # env loading & validation
  caller.ts   # Zvonok HTTP client
  index.ts    # cron scheduler entry point
```

## Notes

- The service must stay running for the cron to fire. To keep it alive on
  reboot, register it with `systemd`, `pm2`, or `launchd`.
- Zvonok charges per call attempt — double-check your `CRON_SCHEDULE`
  before leaving the service running.
