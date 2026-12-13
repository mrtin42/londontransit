import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import { reportError } from './errors/report';

export type Command = {
  data: { name: string };
  execute: (interaction: any) => Promise<unknown>;
  autocomplete?: (interaction: any) => Promise<unknown>;
  // handles buttons and select menus whose customId starts with componentPrefix
  component?: (interaction: any) => Promise<unknown>;
  componentPrefix?: string;
};

export function loadCommands(commandsPath: string): { commands: Map<string, Command>; failed: number } {
  const commands = new Map<string, Command>();
  let failed = 0;

  for (const entry of fs.readdirSync(commandsPath, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue; // .DS_Store and friends #macOS
    const folder = path.join(commandsPath, entry.name);
    const files = fs.readdirSync(folder).filter(file => file.endsWith('.ts') || file.endsWith('.js'));
    const file = files.find(f => f.endsWith('.ts')) ?? files[0]; // prioritise .ts over .js if both exist
    if (!file) continue;

    try {
      const command = require(path.join(folder, file));
      if (!command.data || !command.execute) throw new Error(`Command in ${file} is missing data or execute properties`);
      commands.set(command.data.name, command);
      console.log(chalk.blue(`Loaded command: ${command.data.name}`));
    } catch (error) {
      failed++;
      void reportError(error, `Failed to load command folder "${entry.name}"`);
    }
  }
  return { commands, failed };
}
