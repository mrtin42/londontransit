import 'dotenv/config';
import './utils/errors/install'; // must stay above everything else so it can catch their errors
import path from 'path';
import chalk from 'chalk';
import { Interaction, MessageFlags } from 'discord.js';
import deploy from './deploy';
import { loadCommands } from './utils/commands';
import { connect, startUptimeMonitor, startWatchdog } from './utils/connection';
import { reportError } from './utils/errors/report';
import { handleInteractionError } from './utils/errors/respond';

const { commands, failed } = loadCommands(path.join(__dirname, 'commands'));

async function route(interaction: Interaction): Promise<void> {
  if (interaction.isChatInputCommand()) {
    const command = commands.get(interaction.commandName);
    if (!command) {
      console.warn(chalk.red(`Command ${interaction.commandName} not found.`));
      await interaction.reply({ content: 'This command is not supported.', flags: [MessageFlags.Ephemeral] });
      return;
    }
    await command.execute(interaction);
  } else if (interaction.isAutocomplete()) {
    const command = commands.get(interaction.commandName);
    if (!command?.autocomplete) {
      console.warn(chalk.yellow(`Command ${interaction.commandName} does not support autocomplete.`));
      await interaction.respond([]);
      return;
    }
    await command.autocomplete(interaction);
  } else if (interaction.isMessageComponent()) {
    for (const command of commands.values()) {
      if (command.component && command.componentPrefix && interaction.customId.startsWith(command.componentPrefix)) {
        await command.component(interaction);
        return;
      }
    }
    await interaction.reply({ content: 'Unknown interaction. This should never happen, please contact developer.', flags: [MessageFlags.Ephemeral] });
  }
}

// never rejects, so a failing command can't affect anything outside of itself
async function onInteraction(interaction: Interaction): Promise<void> {
  try {
    await route(interaction);
  } catch (error) {
    await handleInteractionError(interaction, error);
  }
}

startUptimeMonitor(Number(process.env.UPTIME_PORT) || undefined); // set UPTIME_PORT when running two bots on one machine
startWatchdog(onInteraction);
void connect(onInteraction);

if (failed === 0) {
  void deploy([...commands.values()]);
} else {
  // deploying replaces the full list, so doing it now would delete the broken command from discord
  void reportError(new Error(`${failed} command(s) failed to load, leaving the deployed commands as they are`), 'Skipped deploying commands');
}
