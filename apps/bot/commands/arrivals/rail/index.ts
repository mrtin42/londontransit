import { AutocompleteInteraction, ChatInputCommandInteraction, MessageComponentInteraction, MessageFlags } from 'discord.js';
import { isAutocompleteChoice, station } from '@/utils/autocomplete';
import { ALL, applyFilter, getStation, isStationId } from './trains';
import { LINE_MENU, railPanel, readState } from './panels';

export async function railArrivals(interaction: ChatInputCommandInteraction) {
  const option = interaction.options.getString('station', true);
  const id = option.slice('auto:'.length);
  if (!isAutocompleteChoice(option) || !isStationId(id)) {
    await interaction.editReply({ content: 'Please select a station from the autocomplete suggestions.' });
    return;
  }
  const panel = railPanel(await getStation(id), { line: ALL, direction: ALL });
  await interaction.editReply({ components: [panel], flags: [MessageFlags.IsComponentsV2] });
}

/** The line and direction menus, and the refresh button. */
export async function railComponent(interaction: MessageComponentInteraction) {
  await interaction.deferUpdate();
  const { id, filter } = readState(interaction.customId);
  if (!isStationId(id)) return;

  const station = await getStation(id);
  if (interaction.isStringSelectMenu()) {
    const [choice] = interaction.values;
    if (interaction.customId.startsWith(LINE_MENU)) {
      filter.line = choice;
      // don't leave someone looking at the northbound victoria line when they switch to the (east-west) central
      if (applyFilter(station.lines, filter).length === 0) filter.direction = ALL;
    } else {
      filter.direction = choice;
    }
  }
  await interaction.editReply({ components: [railPanel(station, filter)], flags: [MessageFlags.IsComponentsV2] });
}

export async function railAutocomplete(interaction: AutocompleteInteraction) {
  const choices = await station(interaction.options.getFocused());
  await interaction.respond(choices.map(choice => ({ name: choice.name, value: choice.id })));
}
