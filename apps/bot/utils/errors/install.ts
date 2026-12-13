import { reportError } from './report';

/**
 * Last line of defence. Imported at the very top of index.ts so it's active before anything else can fail.
 * There's deliberately no process.exit here: the bot keeps running.
 */
process.on('uncaughtException', (error) => { void reportError(error, 'Uncaught exception'); });
process.on('unhandledRejection', (reason) => { void reportError(reason, 'Unhandled promise rejection'); });

// if the terminal/log pipe disappears, logging itself emits an error. without these that becomes an endless loop
process.stdout.on('error', () => {});
process.stderr.on('error', () => {});
