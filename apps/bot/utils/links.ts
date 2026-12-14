import { Dub } from 'dub';
import chalk from 'chalk';
import { reportError } from './errors/report';

const dub = new Dub({ timeoutMs: 4_000, retryConfig: { strategy: 'none' } });

/** Shorten a link, falling back to the original if dub.co is unavailable. Never throws. */
export async function shortenLink(url: string): Promise<string> {
  if (process.env.NODE_ENV === 'development') {
    console.warn(chalk.yellow('Development mode: not shortening the link to avoid hitting plan link limit.'));
    return url;
  }
  if (!process.env.DUB_API_KEY) return url; // shortening is optional
  try {
    const link = await dub.links.create({ url, prefix: '/j/', domain: 'j.londontransit.org.uk' });
    return link.shortLink || url;
  } catch (error) {
    void reportError(error, 'Failed to shorten a journey link');
    return url;
  }
}

// i might get rid of this