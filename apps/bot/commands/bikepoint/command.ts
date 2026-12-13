import { ActionRowBuilder, AutocompleteInteraction, ButtonBuilder, ButtonStyle, ContainerBuilder, MessageFlags, SeparatorBuilder, TextDisplayBuilder } from 'discord.js';
import { isNotFound, tflGet } from '@/utils/tfl/client';
import { isDockId, suggestDocks, tidyName } from './docks';

const REFRESH = 'cycledock-refresh:';
const SANTANDER_RED = 0xec0000;
const NOT_FOUND = "I couldn't find that dock. Start typing a street, station or area and pick one of the suggestions.";

const data = {
  name: 'cycledock',
  description: 'See how many bikes and free spaces a Santander Cycles dock has',
  options: [
    {
      name: 'dock',
      description: 'Start typing a street, station or area, then pick a dock',
      type: 3,
      required: true,
      autocomplete: true,
      max_length: 100,
    }
  ],
  integration_types: [0, 1],
  contexts: [0, 1, 2]
};

const text = (content: string) => new TextDisplayBuilder().setContent(content);
const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

// find if they didnt pick a suggestion
async function findDockId(input: string): Promise<string | null> {
  if (isDockId(input)) return input;
  const [first] = await suggestDocks(input);
  if (first) return first.value;
  const results = await tflGet<any[]>(['BikePoint', 'Search'], { params: { query: input } });
  return results?.find(dock => isDockId(dock?.id))?.id ?? null;
}

async function dockPanel(id: string): Promise<ContainerBuilder> {
  let dock;
  try {
    dock = await tflGet(['BikePoint', id]);
  } catch (error) {
    if (!isNotFound(error)) throw error; // hope this finally mitigates total crash of the bot
  }
  if (!dock?.commonName) return new ContainerBuilder().addTextDisplayComponents(text(NOT_FOUND));

  // properties are looked up by name, as their position in the list isn't guaranteed
  const property = (key: string) => dock.additionalProperties?.find((p: any) => p.key === key)?.value;
  const count = (key: string) => Number.parseInt(property(key), 10) || 0;
  const bikes = count('NbBikes');
  const eBikes = count('NbEBikes');
  const standard = count('NbStandardBikes');
  const spaces = count('NbEmptyDocks');
  const docks = count('NbDocks');
  const closed = property('Locked') === 'true' || property('Installed') === 'false';

  const split = bikes > 0 ? ` (${plural(standard, 'pedal bike')}, ${plural(eBikes, 'e-bike')})` : '';
  const lines = [
    closed ? '⚠️ **This dock is closed right now.**\n' : '',
    `🚲 **${plural(bikes, 'bike')}** to hire${split}`,
    `🅿️ **${plural(spaces, 'free space')}** to return a bike`,
    `-# ${plural(docks, 'dock')} in total${property('Temporary') === 'true' ? ' • Temporary dock' : ''}`,
    // 1 bikes or 2 bike #grammar
  ];

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${dock.lat},${dock.lon}`;
  return new ContainerBuilder()
    .setAccentColor(SANTANDER_RED)
    .addTextDisplayComponents(text(`## ${tidyName(dock.commonName)}\n-# Santander Cycles dock`))
    .addSeparatorComponents(new SeparatorBuilder())
    .addTextDisplayComponents(text(lines.filter(Boolean).join('\n')))
    .addSeparatorComponents(new SeparatorBuilder())
    .addActionRowComponents(new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId(`${REFRESH}${id}`).setLabel('Refresh').setEmoji('🔄').setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setURL(mapsUrl).setLabel('Open in Maps').setEmoji('🗺️').setStyle(ButtonStyle.Link),
    ))
    .addTextDisplayComponents(text(`-# Updated <t:${Math.floor(Date.now() / 1000)}:R> • Powered by Transport for London`));
}

async function execute(interaction: any) {
  await interaction.deferReply();
  const id = await findDockId(interaction.options.getString('dock', true).trim());
  const panel = id ? await dockPanel(id) : new ContainerBuilder().addTextDisplayComponents(text(NOT_FOUND));
  await interaction.editReply({ components: [panel], flags: MessageFlags.IsComponentsV2 });
}

async function autocomplete(interaction: AutocompleteInteraction) {
  await interaction.respond(await suggestDocks(interaction.options.getFocused()));
}

async function component(interaction: any) {
  await interaction.deferUpdate();
  const id = interaction.customId.slice(REFRESH.length);
  await interaction.editReply({ components: [await dockPanel(id)], flags: MessageFlags.IsComponentsV2 });
}

const componentPrefix = 'cycledock-';

export { data, execute, autocomplete, component, componentPrefix };
