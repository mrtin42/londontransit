import { ActionRowBuilder, ButtonBuilder, ButtonStyle, ContainerBuilder, SeparatorBuilder, StringSelectMenuBuilder, TextDisplayBuilder } from 'discord.js';
import { transportModeEmojisById, undergroundLineEmojisById } from '@/utils/constants/emoji';
import { lines as knownLines } from '@/utils/constants/lines';
import { ALL, applyFilter, Filter, Line, Station, TERMINATING } from './trains';

export const RAIL_PREFIX = 'arrivals-rail-';
export const LINE_MENU = `${RAIL_PREFIX}line:`;
export const DIRECTION_MENU = `${RAIL_PREFIX}direction:`;
export const REFRESH = `${RAIL_PREFIX}refresh:`;

const MAX_OPTIONS = 25; 
const MAX_TEXT = 3_500; 

const text = (content: string) => new TextDisplayBuilder().setContent(content);
const shorten = (value: string, max: number) => (value.length > max ? `${value.slice(0, max - 1)}…` : value);

// everything needed to rebuild the panel is kept in its buttons and menus, so they still work after a restart
const state = (id: string, filter: Filter) => [id, filter.line, filter.direction].join(':');

export function readState(customId: string): { id: string; filter: Filter } {
  const [, id = '', line = ALL, direction = ALL] = customId.split(':');
  return { id, filter: { line, direction } };
}

function emojiFor(line: Line): string {
  if (line.mode === 'tube') return undergroundLineEmojisById[line.id]?.markdown ?? '🚇';
  return transportModeEmojisById[line.mode]?.markdown ?? '🚉';
}

function wait(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  return minutes < 1 ? '**Due**' : `${minutes} min`;
}

function lineText(line: Line, trainsEach: number): string {
  const directions = line.directions.map(({ name, platforms, trains }) => {
    const several = platforms.length > 1;
    const where = platforms.length === 0 ? '' : ` (Platform${several ? 's' : ''} ${platforms.join(', ')})`;
    const rows = trains.slice(0, trainsEach).map(train =>
      `${shorten(train.destination, 50)} - ${wait(train.seconds)}${several && train.platform ? ` (Plat. ${train.platform})` : ''}`
    );
    return `**${shorten(name, 80)}**${shorten(where, 40)}\n${rows.join('\n')}`;
  });
  return `### ${emojiFor(line)} ${line.name}\n${directions.join('\n')}`;
}

// should max out limit while evenly splitting how many show up for each line
function linesText(lines: Line[]): string[] {
  const count = lines.reduce((total, line) => total + line.directions.length, 0);
  const ideal = count === 1 ? 8 : count <= 2 ? 5 : count <= 5 ? 3 : 2;
  for (let each = ideal; each >= 1; each--) {
    const content = lines.map(line => lineText(line, each));
    if (content.join('').length <= MAX_TEXT) return content;
  }
  const fits: string[] = [];
  for (const content of lines.map(line => lineText(line, 1))) {
    if (fits.join('').length + content.length > MAX_TEXT) break;
    fits.push(content);
  }
  return fits;
}

type Option = { label: string; value: string; description?: string };

function menu(customId: string, all: string, options: Option[], selected: string): ActionRowBuilder<StringSelectMenuBuilder> {
  return new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(
    new StringSelectMenuBuilder().setCustomId(customId).addOptions(
      [{ label: all, value: ALL }, ...options].slice(0, MAX_OPTIONS).map(option => ({
        ...option,
        label: shorten(option.label, 100),
        ...(option.description ? { description: shorten(option.description, 100) } : {}),
        default: option.value === selected,
      }))
    )
  );
}

function lineOptions(station: Station, filter: Filter): Option[] {
  const options: Option[] = station.lines.map(line => ({ label: line.name, value: line.id }));
  // keep what's been chosen, even when it has no trains at the moment
  if (filter.line !== ALL && !options.some(option => option.value === filter.line)) {
    options.unshift({ label: knownLines.find(line => line.id === filter.line)?.name ?? filter.line, value: filter.line });
  }
  return options;
}

function directionOptions(station: Station, filter: Filter): Option[] {
  const options = new Map<string, { label: string; destinations: Set<string> }>();
  for (const line of applyFilter(station.lines, { line: filter.line, direction: ALL })) {
    for (const direction of line.directions) {
      const option = options.get(direction.key) ?? { label: direction.name, destinations: new Set<string>() };
      direction.destinations.forEach(destination => option.destinations.add(destination));
      options.set(direction.key, option);
    }
  }
  if (filter.direction !== ALL && !options.has(filter.direction)) {
    const label = filter.direction === TERMINATING ? 'Terminating here' : filter.direction.replace(/-/g, ' ').replace(/^./, letter => letter.toUpperCase());
    options.set(filter.direction, { label, destinations: new Set() });
  }
  return [...options].map(([value, { label, destinations }]) => ({ label, value, description: [...destinations].join(', ') || undefined }));
}

export function railPanel(station: Station, filter: Filter): ContainerBuilder {
  const container = new ContainerBuilder()
    .addTextDisplayComponents(text(`## Next arrivals${station.name ? ` at ${station.name}` : ''}`))
    .addSeparatorComponents(new SeparatorBuilder());

  const shown = applyFilter(station.lines, filter);
  if (shown.length === 0) {
    const filtered = station.lines.length > 0;
    container.addTextDisplayComponents(text(filtered ? 'No trains matching your choices are due right now.' : 'No trains are due at this station right now.'));
  } else {
    linesText(shown).forEach(content => container.addTextDisplayComponents(text(content)));
  }

  container.addSeparatorComponents(new SeparatorBuilder());
  const lines = lineOptions(station, filter);
  const directions = directionOptions(station, filter);
  // begone empty / useless menus
  if (lines.length > 1 || filter.line !== ALL) {
    container.addActionRowComponents(menu(`${LINE_MENU}${state(station.id, filter)}`, 'All lines', lines, filter.line));
  }
  if (directions.length > 1 || filter.direction !== ALL) {
    container.addActionRowComponents(menu(`${DIRECTION_MENU}${state(station.id, filter)}`, 'All directions', directions, filter.direction));
  }
  return container
    .addActionRowComponents(new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId(`${REFRESH}${state(station.id, filter)}`).setLabel('Refresh').setStyle(ButtonStyle.Secondary)
    ))
    .addTextDisplayComponents(text(`-# Updated <t:${Math.floor(Date.now() / 1000)}:R> • Powered by Transport for London`));
}
