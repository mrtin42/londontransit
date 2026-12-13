import axios from 'axios';
import chalk from 'chalk';
import { inspect } from 'util';

/**
 * Error reporting.
 * The golden rule of this file: nothing exported from here may ever throw or reject.
 * It runs when something has already gone wrong, so it can't be allowed to make things worse.
 */

const REPEAT_WINDOW_MS = 5 * 60_000; // identical errors are sent once per window, then counted
const MAX_REPORTS_PER_MINUTE = 10; // stops an error loop from flooding the webhook
const WEBHOOK_TIMEOUT_MS = 5_000;

type DescribedError = { name: string; message: string; stack: string };

const recent = new Map<string, { lastSent: number; suppressed: number }>();
let sentTimestamps: number[] = [];
let heldBack = 0; // errors that only made it to the console because of MAX_REPORTS_PER_MINUTE

// anything can be thrown in JS (null, strings, objects with cursed getters), so assume nothing
export function describeError(error: unknown): DescribedError {
  try {
    if (error instanceof Error) {
      const cause = error.cause ? `\nCaused by: ${describeError(error.cause).message}` : '';
      return {
        name: redact(String(error.name || 'Error')),
        message: redact(String(error.message || '(no message)') + cause),
        stack: redact(String(error.stack || 'No stack trace available.')),
      };
    }
    const text = typeof error === 'object' && error !== null ? inspect(error, { depth: 2 }) : String(error);
    return { name: 'Non-Error thrown', message: redact(text), stack: 'No stack trace available.' };
  } catch {
    return { name: 'Unknown error', message: 'The error could not be described.', stack: 'No stack trace available.' };
  }
}

// keep secrets out of logs and webhook messages
function redact(text: string): string {
  let out = text.replace(/app_key=[^&\s"']+/gi, 'app_key=[redacted]');
  for (const key of ['CLIENT_TOKEN', 'TFL_APP_KEY', 'DUB_API_KEY', 'ERROR_WEBHOOK_URL']) {
    const secret = process.env[key];
    if (secret && secret.length > 5) out = out.split(secret).join(`[${key}]`);
  }
  return out;
}

// discord rejects the entire message if a field is over 1024 characters
function codeBlock(text: string): string {
  return `\`\`\`\n${text.replace(/```/g, "'''").slice(0, 1000)}\n\`\`\``;
}

// returns null if this error should be skipped, or the number of repeats since it was last sent
function claimSlot(signature: string): number | null {
  const now = Date.now();
  const previous = recent.get(signature);
  if (previous && now - previous.lastSent < REPEAT_WINDOW_MS) {
    previous.suppressed++;
    return null;
  }
  sentTimestamps = sentTimestamps.filter(t => now - t < 60_000);
  if (sentTimestamps.length >= MAX_REPORTS_PER_MINUTE) {
    heldBack++;
    return null;
  }
  sentTimestamps.push(now);
  if (recent.size > 200) recent.clear();
  recent.set(signature, { lastSent: now, suppressed: 0 });
  return previous?.suppressed ?? 0;
}

/** Log an error and send it to the error webhook. Never throws, so it's safe to call without awaiting. */
export async function reportError(error: unknown, context: string): Promise<void> {
  try {
    const { name, message, stack } = describeError(error);
    console.error(chalk.bgRedBright(`[ERR] ${context}`));
    console.error(stack.includes(message) ? stack : `${name}: ${message}\n${stack}`);

    const webhook = process.env.ERROR_WEBHOOK_URL;
    if (!webhook) return;

    const repeats = claimSlot(`${context}|${name}|${message.slice(0, 200)}`);
    if (repeats === null) return;

    const missed = heldBack;
    heldBack = 0;

    // built by hand rather than with EmbedBuilder, as that throws when validation fails
    await axios.post(webhook, {
      content: '**⚠️ | An error occurred in LondonTransit.**',
      allowed_mentions: { parse: [] },
      embeds: [{
        title: context.slice(0, 250),
        color: 0xed4245,
        fields: [
          { name: 'Error', value: codeBlock(`${name}: ${message}`) },
          { name: 'Stack Trace', value: codeBlock(stack) },
          ...(repeats > 0 ? [{ name: 'Repeats', value: `Happened ${repeats} more time(s) since the last report.` }] : []),
          ...(missed > 0 ? [{ name: 'Held back', value: `${missed} other report(s) were skipped to avoid flooding this channel. Check the console logs for them.` }] : []),
        ],
        timestamp: new Date().toISOString(),
      }],
    }, { signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS) });
  } catch (reportingError) {
    try {
      console.error(chalk.red('Failed to send error report:'), describeError(reportingError).message);
    } catch { /* nowhere left to report to */ }
  }
}
