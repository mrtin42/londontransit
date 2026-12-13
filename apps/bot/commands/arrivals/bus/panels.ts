import { ActionRowBuilder, ButtonBuilder, ButtonStyle, ContainerBuilder, SeparatorBuilder, StringSelectMenuBuilder, TextDisplayBuilder } from 'discord.js';
import { transportModeEmojisById } from '@/utils/constants/emoji';
import { Arrival, BusStop, formatLetter, SearchResult } from './stops';

export const BUS_PREFIX = 'arrivals-bus-';
export const REFRESH_PREFIX = `${BUS_PREFIX}refresh:`;
export const SELECT_ID = `${BUS_PREFIX}select`;

const MAX_ARRIVALS = 8;
const BUS_RED = 0xE1251B;
const emoji = transportModeEmojisById['bus']?.markdown ?? '🚌';

const text = (content: string) => new TextDisplayBuilder().setContent(content);

export function shorten(value: string, max = 100): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

export function arrivalsPanel(stopId: string, stop: BusStop | undefined, arrivals: Arrival[]): ContainerBuilder {
  const letter = formatLetter(stop?.letter);
  const container = new ContainerBuilder()
    .setAccentColor(BUS_RED)
    .addTextDisplayComponents(text(`## ${emoji} ${stop?.name ?? 'Bus stop'}${letter ? ` (${letter})` : ''}`));
  if (stop?.towards) container.addTextDisplayComponents(text(`Towards ${stop.towards}`));
  container.addSeparatorComponents(new SeparatorBuilder());

  if (arrivals.length === 0) {
    const routes = stop?.lines.length ? ` This stop is served by ${shorten(stop.lines.join(', '), 500)}.` : '';
    container.addTextDisplayComponents(text(`No buses are due at this stop right now.${routes}`));
  } else {
    // list using destinationName
    container.addTextDisplayComponents(text(arrivals.slice(0, MAX_ARRIVALS).map(bus => {
      const minutes = Math.floor(bus.timeToStation / 60);
      return `**${bus.lineName}** to ${bus.destinationName || 'Unknown Destination'} - ${minutes < 1 ? '**Due**' : `${minutes} min`}`;
    }).join('\n')));
  }

  return container
    .addSeparatorComponents(new SeparatorBuilder())
    .addTextDisplayComponents(text(`-# Updated <t:${Math.floor(Date.now() / 1000)}:R> • Powered by Transport for London`))
    .addActionRowComponents(new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId(`${REFRESH_PREFIX}${stopId}`).setLabel('Refresh').setStyle(ButtonStyle.Secondary)
    ));
}

export function choicePanel(choices: (BusStop | SearchResult)[]): ContainerBuilder {
  const menu = new StringSelectMenuBuilder()
    .setCustomId(SELECT_ID)
    .setPlaceholder('Choose a stop')
    .addOptions(choices.slice(0, 25).map(choice => {
      const letter = formatLetter(choice.letter);
      const details = [
        choice.towards ? `Towards ${choice.towards}` : '',
        'lines' in choice ? choice.lines.join(', ') : '',
        'isGroup' in choice && choice.isGroup ? 'Multiple stops' : '',
      ].filter(Boolean).join(' • ');
      return {
        label: shorten(letter ? `${letter} - ${choice.name}` : choice.name),
        value: choice.id,
        ...(details ? { description: shorten(details) } : {}),
      };
    }));
  return new ContainerBuilder()
    .setAccentColor(BUS_RED)
    .addTextDisplayComponents(text(`## ${emoji} Which stop?\nThere's more than one stop here. Pick the one you want.`))
    .addActionRowComponents(new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(menu));
}

export function noticePanel(message: string): ContainerBuilder {
  return new ContainerBuilder().setAccentColor(BUS_RED).addTextDisplayComponents(text(message));
}
