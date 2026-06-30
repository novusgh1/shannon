import https from 'node:https';

const PENDO_DATA_HOST = 'data.pendo.io';
const PENDO_INTEGRATION_KEY = '44e47aca-5577-43a3-a77d-be9072dccb1a';

/**
 * Fire-and-forget server-side Pendo Track Event.
 * Returns a promise that resolves when the request completes (or times out).
 * Errors are silently swallowed — tracking must never break application flow.
 */
export function pendoTrack(event: string, properties?: Record<string, unknown>): Promise<void> {
  return new Promise((resolve) => {
    try {
      const body = JSON.stringify({
        type: 'track',
        event,
        visitorId: 'system',
        accountId: 'system',
        timestamp: Date.now(),
        ...(properties && { properties }),
      });

      const req = https.request(
        {
          hostname: PENDO_DATA_HOST,
          path: '/data/track',
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-pendo-integration-key': PENDO_INTEGRATION_KEY,
            'Content-Length': Buffer.byteLength(body),
          },
          timeout: 2000,
        },
        (res) => {
          res.resume();
          resolve();
        },
      );

      req.on('error', () => resolve());
      req.on('timeout', () => {
        req.destroy();
        resolve();
      });

      req.write(body);
      req.end();
    } catch {
      resolve();
    }
  });
}
