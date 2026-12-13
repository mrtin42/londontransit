import { ActionRowBuilder, ButtonBuilder, ButtonStyle, ContainerBuilder, MessageFlags, SeparatorBuilder, TextDisplayBuilder } from 'discord.js';
import { isNotFound, tflGet } from '@/utils/tfl/client';
import { lines as knownLines } from '@/utils/constants/lines';
import { transportModeEmojisById, undergroundLineEmojisById } from '@/utils/constants/emoji';
import { emoji as severityEmoji } from '../network/utils';

export const LINE_REFRESH = 'status-line-refresh:';

type Mode = { label: string; colour: number; emoji: string };

// what kind of service each TfL mode is, so a line's panel says at a glance whether it's a tube, a bus or anything else
const MODES: Record<string, Mode> = {
  'tube': { label: 'London Underground', colour: 0x0019a8, emoji: transportModeEmojisById.tube.markdown },
  'overground': { label: 'London Overground', colour: 0xee7c0e, emoji: transportModeEmojisById.overground.markdown },
  'elizabeth-line': { label: 'Elizabeth line', colour: 0x60399e, emoji: transportModeEmojisById['elizabeth-line'].markdown },
  'dlr': { label: 'Docklands Light Railway', colour: 0x00afad, emoji: transportModeEmojisById.dlr.markdown },
  'tram': { label: 'London Trams', colour: 0x5fb526, emoji: transportModeEmojisById.tram.markdown },
  'bus': { label: 'London Buses', colour: 0xe1251b, emoji: transportModeEmojisById.bus.markdown },
  'cable-car': { label: 'Cable car', colour: 0xe21836, emoji: '🚡' },
  'river-bus': { label: 'River services', colour: 0x00a0e2, emoji: '⛴️' },
  'national-rail': { label: 'National Rail', colour: 0x000f9f, emoji: transportModeEmojisById['national-rail'].markdown },
};
const UNKNOWN_MODE: Mode = { label: 'TfL', colour: 0x000f9f, emoji: '🚉' };

// each line's own colour, where it has one; otherwise its mode's colour is used
const LINE_COLOURS: Record<string, number> = {
  'bakerloo': 0xb26300, 'central': 0xdc241f, 'circle': 0xffc80a, 'district': 0x007d32,
  'hammersmith-city': 0xf589a6, 'jubilee': 0x838d93, 'metropolitan': 0x9b0058, 'northern': 0x231f20,
  'piccadilly': 0x0019a8, 'victoria': 0x039be5, 'waterloo-city': 0x76d0bd,
  'liberty': 0x5d6061, 'lioness': 0xfaa61a, 'mildmay': 0x0077ad, 'suffragette': 0x5bbd72, 'weaver': 0x823a62, 'windrush': 0xed1b00,
};

const MAX_REASON = 1_200; // a few statuses at this length still fit within discord's 4000 characters

const text = (content: string) => new TextDisplayBuilder().setContent(content);

function displayName(line: any): string {
  const known = knownLines.find(l => l.id === line.id)?.name;
  if (known) return known;
  if (line.modeName === 'bus') return `Route ${line.name}`;
  return line.name;
}

/** TfL's reasons often start with the line's name ("Mildmay Line: ...") and end with blank lines. */
function cleanReason(reason: string): string {
  let cleaned = reason.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
  const colon = cleaned.indexOf(': ');
  if (colon > 0 && colon <= 40 && !cleaned.slice(0, colon).includes('.')) cleaned = cleaned.slice(colon + 2);
  return cleaned.length > MAX_REASON ? `${cleaned.slice(0, MAX_REASON - 1)}…` : cleaned;
}

function statusText(statuses: any[]): string {
  if (statuses.length === 0) return '**No status available** right now.';
  const seen = new Set<string>();
  const blocks: string[] = [];
  for (const status of statuses) {
    const reason = status.reason ? cleanReason(status.reason) : '';
    const key = `${status.statusSeverityDescription}|${reason}`;
    if (seen.has(key)) continue; // TfL repeats a status for each part of the line it affects
    seen.add(key);
    const heading = `${severityEmoji(status.statusSeverity) || '•'} **${status.statusSeverityDescription || 'Unknown'}**`;
    blocks.push(reason ? `${heading}\n${reason}` : heading);
  }
  return blocks.join('\n\n');
}

function notice(message: string): ContainerBuilder {
  return new ContainerBuilder().addTextDisplayComponents(text(message));
}

/** Everything needed to show a line's status, so a refresh can rebuild it from just the ID. */
export async function linePanel(lineId: string): Promise<ContainerBuilder> {
  let found;
  try {
    found = await tflGet(['Line', lineId, 'Status']);
  } catch (error) {
    if (!isNotFound(error)) throw error; // handled and reported centrally
  }
  const line = found?.[0];
  if (!line) return notice("I couldn't find that line. Pick one of the suggestions, or type a bus route number like 25 or N29.");

  const mode = MODES[line.modeName] ?? UNKNOWN_MODE;
  const name = displayName(line);
  const lineEmoji = line.modeName === 'tube' ? undergroundLineEmojisById[line.id]?.markdown ?? mode.emoji : mode.emoji;
  const subtitle = mode.label === name ? '' : `\n-# ${mode.label}`;

  return new ContainerBuilder()
    .setAccentColor(LINE_COLOURS[line.id] ?? mode.colour)
    .addTextDisplayComponents(text(`## ${lineEmoji} ${name}${subtitle}`))
    .addSeparatorComponents(new SeparatorBuilder())
    .addTextDisplayComponents(text(statusText(line.lineStatuses ?? [])))
    .addSeparatorComponents(new SeparatorBuilder())
    .addActionRowComponents(new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId(`${LINE_REFRESH}${line.id}`.slice(0, 100))
        .setLabel('Refresh')
        .setEmoji('🔄')
        .setStyle(ButtonStyle.Secondary),
    ))
    .addTextDisplayComponents(text(`-# Updated <t:${Math.floor(Date.now() / 1000)}:R> • Powered by Transport for London`));
}

export default async function lineStatus(interaction: any, lineId: string) {
  await interaction.deferReply(); // discord only waits 3 seconds and TfL can take much longer
  await interaction.editReply({ components: [await linePanel(lineId)], flags: MessageFlags.IsComponentsV2 });
}

export async function lineRefresh(interaction: any) {
  await interaction.deferUpdate();
  const lineId = interaction.customId.slice(LINE_REFRESH.length);
  await interaction.editReply({ components: [await linePanel(lineId)], flags: MessageFlags.IsComponentsV2 });
}

export { lineStatus };
