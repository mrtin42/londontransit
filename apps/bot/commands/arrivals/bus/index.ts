import { AutocompleteInteraction, ChatInputCommandInteraction, ContainerBuilder, MessageComponentInteraction, MessageFlags } from 'discord.js';
import { isAutocompleteChoice } from '@/utils/autocomplete';
import { AUTOCOMPLETE } from '@/utils/tfl/client';
import { reportError } from '@/utils/errors/report';
import { formatLetter, getArrivals, getStops, isGroupId, isStopId, SearchResult, searchStops } from './stops';
import { arrivalsPanel, choicePanel, noticePanel, REFRESH_PREFIX, shorten } from './panels';

const NOT_FOUND = 'No bus stops found. Try the name of the stop, or the 5-digit code shown on it.';

async function stopPanel(stopId: string): Promise<ContainerBuilder> {
  const [arrivals, stops] = await Promise.all([
    getArrivals(stopId),
    // the stop's name is nice to have, but not worth losing the arrivals over
    getStops(stopId).catch(error => {
      void reportError(error, 'Error fetching bus stop details');
      return null;
    }),
  ]);
  if (stops?.length === 0 && arrivals.length === 0) return noticePanel(NOT_FOUND);
  return arrivalsPanel(stopId, stops?.find(stop => stop.id === stopId), arrivals);
}

// show arrivals for a stop, or a menu if the id returns a group
async function panelFor(id: string): Promise<ContainerBuilder> {
  if (!isStopId(id)) return noticePanel(NOT_FOUND);
  if (!isGroupId(id)) return stopPanel(id);
  const stops = await getStops(id);
  if (stops.length === 0) return noticePanel('No bus stops in use were found there.');
  return stops.length === 1 ? stopPanel(stops[0].id) : choicePanel(stops);
}

export async function busArrivals(interaction: ChatInputCommandInteraction) {
  const option = interaction.options.getString('stop', true);
  let panel: ContainerBuilder;

  if (isAutocompleteChoice(option)) {
    panel = await panelFor(option.slice('auto:'.length));
  } else {
    // typed without picking a suggestion, e.g. a 5-digit stop code
    const results = await searchStops(option);
    if (results.length === 0) panel = noticePanel(NOT_FOUND);
    else if (results.length === 1) panel = await panelFor(results[0].id);
    else panel = choicePanel(results);
  }
  await interaction.editReply({ components: [panel], flags: [MessageFlags.IsComponentsV2] });
}

function choiceName(result: SearchResult): string {
  const letter = formatLetter(result.letter);
  const suffix = result.isGroup ? ' (choose stop)' : `${letter ? ` (${letter})` : ''}${result.towards ? ` → ${result.towards}` : ''}`;
  return shorten(result.name + suffix);
}

export async function busAutocomplete(interaction: AutocompleteInteraction) {
  let results: SearchResult[] = [];
  try {
    results = await searchStops(interaction.options.getFocused(), AUTOCOMPLETE);
  } catch (error) {
    void reportError(error, 'Error fetching bus stop autocomplete');
  }
  await interaction.respond(results.map(result => ({ name: choiceName(result), value: `auto:${result.id}` })));
}

// refresh and stop selectors
export async function busComponent(interaction: MessageComponentInteraction) {
  await interaction.deferUpdate();
  const id = interaction.isStringSelectMenu() ? interaction.values[0] : interaction.customId.slice(REFRESH_PREFIX.length);
  await interaction.editReply({ components: [await panelFor(id)], flags: [MessageFlags.IsComponentsV2] });
}
