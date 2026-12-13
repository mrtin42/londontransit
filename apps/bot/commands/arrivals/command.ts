import { AutocompleteInteraction, ChatInputCommandInteraction, MessageComponentInteraction, SlashCommandBuilder } from 'discord.js';
import chalk from 'chalk';
import { railArrivals, railAutocomplete, railComponent } from './rail';
import { busArrivals, busAutocomplete, busComponent } from './bus';
import { RAIL_PREFIX } from './rail/panels';

const data = new SlashCommandBuilder()
  .setName('arrivals')
  .setDescription('Get live arrivals')
  .addSubcommand(c => c
    .setName('rail')
    .setDescription('Get the next arrivals at a station, by line and direction')
    .addStringOption(option =>
      option.setName('station')
        .setDescription('Station to get next arrivals for')
        .setRequired(true)
        .setAutocomplete(true)))
  .addSubcommand(c => c
    .setName('bus')
    .setDescription('Get the next buses at a bus stop')
    .addStringOption(option =>
      option.setName('stop')
        .setDescription('Name of the stop, or the 5-digit code shown on it')
        .setRequired(true)
        .setMaxLength(100)
        .setAutocomplete(true)))
  .setIntegrationTypes([0, 1])
  .setContexts([0, 1, 2]);

const execute = async (interaction: ChatInputCommandInteraction) => {
  const subcommand = interaction.options.getSubcommand();
  console.log(chalk.blue('Executing command:') + chalk.green(` ${interaction.commandName} ${subcommand}`));
  await interaction.deferReply();

  if (subcommand === 'bus') {
    await busArrivals(interaction);
  } else {
    await railArrivals(interaction);
  }
};

const autocomplete = async (interaction: AutocompleteInteraction) => {
  if (interaction.options.getSubcommand() === 'bus') {
    await busAutocomplete(interaction);
  } else {
    await railAutocomplete(interaction);
  }
};

const component = async (interaction: MessageComponentInteraction) => {
  if (interaction.customId.startsWith(RAIL_PREFIX)) {
    await railComponent(interaction);
  } else {
    await busComponent(interaction);
  }
};
const componentPrefix = 'arrivals-';

export { data, execute, autocomplete, component, componentPrefix };
