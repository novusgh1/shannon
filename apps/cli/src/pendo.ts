/**
 * Pendo server-side track event utility.
 *
 * Fire-and-forget HTTP POST to the Pendo Track API.
 * Failures are silently ignored to never break application flow.
 */

import https from 'node:https';

const PENDO_DATA_HOST = 'data.pendo.io';
const PENDO_INTEGRATION_KEY = '8fba3b13-bea9-4fe9-a041-5dbf8908943e';

export function pendoTrack(event: string, properties?: Record<string, unknown>): void {
  try {
    const body = JSON.stringify({
      type: 'track',
      event,
      visitorId: 'system',
      accountId: 'system',
      timestamp: Date.now(),
      ...(properties && Object.keys(properties).length > 0 && { properties }),
    });

    const req = https.request(
      {
        hostname: PENDO_DATA_HOST,
        path: '/data/track',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-pendo-integration-key': PENDO_INTEGRATION_KEY,
        },
      },
      (res) => {
        res.resume();
      },
    );

    req.on('error', () => {});
    req.write(body);
    req.end();
  } catch {
    // Never let tracking break application flow
  }
}
