import chalk from 'chalk';
import http from 'http';
import { ActivityType, Client, Events, GatewayIntentBits, Interaction } from 'discord.js';
import { reportError } from './errors/report';

const MAX_RETRY_DELAY_MS = 5 * 60_000;
const WATCHDOG_INTERVAL_MS = 30_000;
// discord expects a heartbeat about every 41 seconds and answers each one. three unanswered in a row means the
// connection is dead, even if discord.js still thinks it's connected (which is how the bot went quiet on 10 december)
const HEARTBEAT_STALE_MS = 2 * 60_000;
const MAX_UNHEALTHY_MS = 3 * 60_000; // discord.js reconnects by itself, so only step in once it clearly isn't working
const LOGIN_TIMEOUT_MS = 2 * 60_000;
const DESTROY_TIMEOUT_MS = 15_000; // closing a dead connection can hang, and that mustn't stop us opening a new one
const HEALTH_GRACE_MS = 60_000; // routine reconnects shouldn't trip the uptime monitor

type InteractionHandler = (interaction: Interaction) => Promise<void>;

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let client: Client | null = null;
let connecting = false;
let readyAt = 0; // when the current connection last became ready
let lastHealthy = 0; // when the watchdog last saw a working connection

function isOnline(): boolean {
  return client?.isReady() ?? false;
}

/** When Discord last answered a heartbeat, or when the connection became ready if it hasn't had to yet. */
function lastSignOfLife(): number {
  const heartbeats = client?.ws.shards.map(shard => shard.lastPingTimestamp) ?? [];
  return Math.max(readyAt, ...heartbeats);
}

/** Connected, and Discord is still answering. */
function isHealthy(): boolean {
  return isOnline() && Date.now() - lastSignOfLife() < HEARTBEAT_STALE_MS;
}

function createClient(onInteraction: InteractionHandler): Client {
  const c = new Client({ intents: [GatewayIntentBits.Guilds] });
  c.on(Events.ClientReady, () => {
    readyAt = Date.now();
    lastHealthy = readyAt;
    console.log(chalk.green(`LondonTransit online as ${c.user?.tag}`));
    c.user?.setActivity('the status updates', { type: ActivityType.Watching });
  });
  c.on(Events.Error, error => { void reportError(error, 'Discord client error'); });
  c.on(Events.ShardError, error => { void reportError(error, 'Discord connection error'); });
  c.on(Events.Warn, message => console.warn(chalk.yellow(`Discord warning: ${message}`)));
  c.on(Events.InteractionCreate, interaction => { void onInteraction(interaction); });
  return c;
}

/** Connect to Discord, retrying until it works. */
export async function connect(onInteraction: InteractionHandler): Promise<void> {
  if (connecting) return;
  connecting = true;
  try {
    for (let attempt = 1; ; attempt++) {
      try {
        // a client can't come back after being destroyed, so each attempt needs a new one
        const previous = client;
        client = null;
        if (previous) {
          previous.removeAllListeners(Events.InteractionCreate); // never answer an interaction twice
          await Promise.race([
            previous.destroy(),
            wait(DESTROY_TIMEOUT_MS).then(() => { throw new Error('Closing the old connection timed out'); }),
          ]).catch(error => reportError(error, 'Failed to close the old Discord connection'));
        }
        client = createClient(onInteraction);
        await Promise.race([
          client.login(process.env.CLIENT_TOKEN),
          wait(LOGIN_TIMEOUT_MS).then(() => { throw new Error('Login timed out'); }),
        ]);
        lastHealthy = Date.now(); // logged in; give it the full grace period to become ready
        return;
      } catch (error) {
        // a wrong token won't fix itself, and discord bans IPs that keep trying one. go straight to the longest delay
        const badToken = (error as { code?: unknown } | null)?.code === 'TokenInvalid';
        const delay = badToken ? MAX_RETRY_DELAY_MS : Math.min(5_000 * 2 ** (attempt - 1), MAX_RETRY_DELAY_MS);
        await reportError(error, badToken ? 'Discord rejected CLIENT_TOKEN' : 'Failed to log in to Discord');
        console.warn(chalk.yellow(`Login attempt ${attempt} failed, trying again in ${delay / 1000}s`));
        await wait(delay);
      }
    }
  } finally {
    connecting = false;
  }
}

/** If the connection dies, or goes quiet, and discord.js doesn't recover it, start again with a fresh one. */
export function startWatchdog(onInteraction: InteractionHandler): void {
  let lastTick = Date.now();
  setInterval(() => {
    const now = Date.now();
    const frozenFor = now - lastTick - WATCHDOG_INTERVAL_MS;
    lastTick = now;
    if (frozenFor > WATCHDOG_INTERVAL_MS) {
      // the whole process was paused, e.g. a laptop asleep. the connection will have dropped while it was, so give
      // discord.js the usual time to reconnect by itself instead of reporting it as dead straight away
      console.warn(chalk.yellow(`Woke up after being paused for ${Math.round(frozenFor / 60_000)} minutes; giving the connection time to recover`));
      lastHealthy = now;
      return;
    }
    if (isHealthy()) {
      lastHealthy = Date.now();
    } else if (!connecting && Date.now() - lastHealthy > MAX_UNHEALTHY_MS) {
      const problem = isOnline()
        ? `Discord hasn't answered a heartbeat for ${Math.round((Date.now() - lastSignOfLife()) / 60_000)} minutes, so the connection is dead`
        : 'Offline for over 3 minutes';
      void reportError(new Error(`${problem}. Reconnecting from scratch`), 'Connection watchdog');
      void connect(onInteraction);
    }
  }, WATCHDOG_INTERVAL_MS);
}

/** Uptime endpoint. Returns 503 when the bot is running but isn't actually connected to Discord, or Discord has stopped answering. */
export function startUptimeMonitor(port = 1863): void {
  const server = http.createServer((req, res) => {
    const ok = isHealthy() || (lastHealthy > 0 && Date.now() - lastHealthy < HEALTH_GRACE_MS);
    res.writeHead(ok ? 200 : 503, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: ok ? 'ok' : 'disconnected' }));
  });
  server.on('error', error => { void reportError(error, 'Uptime monitor error'); });
  server.listen(port, () => console.log(chalk.blue(`Uptime monitor is running on port ${port}`)));
}
