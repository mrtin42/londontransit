import axios from 'axios';

const BASE_URL = 'https://api.tfl.gov.uk';

// TfL either answers in well under a second or hangs for up to 20. a retry is usually faster than waiting it out
const DEFAULT_TIMEOUT_MS = 6_000;
const DEFAULT_ATTEMPTS = 3;

// autocomplete must be answered within 3 seconds, so it only gets one quick go
export const AUTOCOMPLETE = { timeout: 2_200, attempts: 1 };

type TflOptions = {
  params?: Record<string, string | number | boolean | undefined>;
  timeout?: number;
  attempts?: number;
};

export class TflError extends Error {
  status?: number;
  userMessage: string;

  constructor(message: string, userMessage: string, status?: number) {
    super(message);
    this.name = 'TflError';
    this.userMessage = userMessage;
    this.status = status;
  }
}

export function isNotFound(error: unknown): boolean {
  return error instanceof TflError && (error.status === 404 || error.status === 400);
}

function toTflError(error: unknown, url: string, timeout: number): TflError {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  const timedOut = axios.isCancel(error); // axios calls this 'canceled', which isn't very helpful
  const reason = timedOut ? `no response within ${timeout / 1000}s` : error instanceof Error ? error.message : String(error);
  const message = `${url} failed: ${status ? `HTTP ${status}` : reason}`;
  if (isInvalidKey(error)) {
    return new TflError(
      `${url} failed: TfL rejected TFL_APP_KEY as invalid (it was probably regenerated or revoked). Put the current key in .env and restart.`,
      "LondonTransit can't reach TfL right now. This has been reported, please try again later.",
      status,
    );
  }
  if (status === 404 || status === 400) return new TflError(message, "TfL couldn't find what you asked for. Please check it and try again.", status);
  if (status === 429) return new TflError(message, 'LondonTransit is making too many requests to TfL. Please try again in a minute.', status);
  if (!status) return new TflError(message, 'TfL took too long to respond. Please try again in a moment.');
  return new TflError(message, 'TfL is having technical problems. Please try again later.', status);
}

// TfL answers a bad app_key with HTTP 429 and the body "Invalid app_key is provided.", which looks just like rate limiting
function isInvalidKey(error: unknown): boolean {
  if (!axios.isAxiosError(error) || error.response?.status !== 429) return false;
  const data = error.response.data;
  const body = typeof data === 'string' ? data : JSON.stringify(data ?? '');
  return /invalid app_key/i.test(body);
}

function shouldRetry(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;
  const status = error.response?.status;
  return status === undefined || status >= 500;
}

/**
 * Every TfL request goes through here: it has a timeout, retries, safely encodes user input,
 * and only ever throws a TflError.
 *
 * @example tflGet(['StopPoint', stopId, 'Arrivals'])
 */
export async function tflGet<T = any>(path: string[], options: TflOptions = {}): Promise<T> {
  const { params, timeout = DEFAULT_TIMEOUT_MS, attempts = DEFAULT_ATTEMPTS } = options;
  const url = '/' + path.map(segment => encodeURIComponent(segment).replace(/%2C/g, ',')).join('/');

  for (let attempt = 1; ; attempt++) {
    try {
      const response = await axios.get<T>(BASE_URL + url, {
        params: { ...params, app_key: process.env.TFL_APP_KEY || undefined },
        signal: AbortSignal.timeout(timeout), // unlike axios' own timeout, this also covers a connection that never opens
      });
      return response.data;
    } catch (error) {
      if (attempt >= attempts || !shouldRetry(error)) throw toTflError(error, url, timeout);
    }
  }
}
