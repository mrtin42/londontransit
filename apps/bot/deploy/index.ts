import { REST, Routes } from 'discord.js';
import { Command } from '../utils/commands';
import { reportError } from '../utils/errors/report';

export default async function deploy(commands: Command[]): Promise<void> {
  try {
    const { CLIENT_TOKEN, CLIENT_ID } = process.env;
    if (!CLIENT_TOKEN || !CLIENT_ID) {
      throw new Error('CLIENT_TOKEN and CLIENT_ID must be set in environment variables');
    }
    console.log(`Started refreshing ${commands.length} application (/) commands.`);
    const rest = new REST({ version: '10' }).setToken(CLIENT_TOKEN);
    await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands.map(command => command.data) });
    console.log(`Successfully refreshed ${commands.length} application (/) commands.`);
    console.warn('Command updates will not propagate immediately to currently active clients.');
  } catch (error) {
    await reportError(error, 'Failed to deploy commands');
  }
}
