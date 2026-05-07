/**
 * Server-side Pendo Track Event service.
 *
 * Sends track events to the Pendo data endpoint via HTTP POST.
 * Failures are logged but never propagate — tracking must not break pipeline execution.
 */

import https from 'node:https';

// TODO: Set PENDO_TRACK_EVENT_SECRET environment variable with your Pendo integration key.
// This is required for server-side track events to reach Pendo.
const PENDO_INTEGRATION_KEY = process.env.PENDO_TRACK_EVENT_SECRET ?? '';
const PENDO_DATA_HOST = 'https://data.pendo-dev.pendo-dev.com';
const PENDO_TRACK_ENDPOINT = `${PENDO_DATA_HOST}/data/track`;

/**
 * Send a server-side Pendo track event.
 *
 * @param event - Descriptive event name
 * @param properties - Event metadata (keep under 512 bytes total)
 * @param visitorId - Unique user identifier, defaults to "system" for CLI/worker context
 * @param accountId - Unique account identifier, defaults to "system" for CLI/worker context
 */
export function pendoTrack(
  event: string,
  properties: Record<string, unknown> = {},
  visitorId = 'system',
  accountId = 'system',
): void {
  if (!PENDO_INTEGRATION_KEY) {
    return;
  }

  const body = JSON.stringify({
    type: 'track',
    event,
    visitorId,
    accountId,
    timestamp: Date.now(),
    properties,
  });

  try {
    const url = new URL(PENDO_TRACK_ENDPOINT);
    const req = https.request(
      {
        hostname: url.hostname,
        port: url.port || 443,
        path: url.pathname,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-pendo-integration-key': PENDO_INTEGRATION_KEY,
          'Content-Length': Buffer.byteLength(body),
        },
        timeout: 5000,
      },
      (res) => {
        res.resume();
      },
    );

    req.on('error', () => {
      // Silently ignore — tracking must not break pipeline execution
    });
    req.on('timeout', () => {
      req.destroy();
    });
    req.write(body);
    req.end();
  } catch {
    // Silently ignore
  }
}
