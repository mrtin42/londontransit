import { ActionRowBuilder, ButtonBuilder, ButtonStyle, ContainerBuilder, MessageFlags, SeparatorBuilder, TextDisplayBuilder } from 'discord.js';

const WEBSITE = 'https://londontransit.org.uk';
const DOCS = 'https://docs.londontransit.org.uk';
const SUPPORT = 'https://github.com/mrtin42/londontransit/issues';

const data = {
  name: 'info',
  description: 'About LondonTransit, and what it can do',
  integration_types: [0, 1],
  contexts: [0, 1, 2]
};

const text = (content: string) => new TextDisplayBuilder().setContent(content);

const panel = new ContainerBuilder()
  .setAccentColor(0x000f9f)
  .addTextDisplayComponents(text(
    '## LondonTransit\n'
    + 'Live Transport for London information, without leaving Discord.'
  ))
  .addSeparatorComponents(new SeparatorBuilder())
  .addTextDisplayComponents(text([
    '**What it can do**',
    '`/arrivals rail` Next trains at a station, by line and direction',
    '`/arrivals bus` Next buses at a stop',
    '`/status line` How a tube line, bus route or other service is running',
    '`/status network` Every line at a glance',
    '`/journey` Plan a route between two stations',
    '`/cycledock` Bikes and free spaces at a Santander Cycles dock',
    '`/locatebus` Where a bus is, from its registration plate',
  ].join('\n')))
  .addSeparatorComponents(new SeparatorBuilder())
  .addTextDisplayComponents(text('Spotted something wrong, or got an idea? Let us know on GitHub.'))
  .addActionRowComponents(new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder().setURL(WEBSITE).setLabel('Website').setStyle(ButtonStyle.Link),
    new ButtonBuilder().setURL(DOCS).setLabel('Docs').setStyle(ButtonStyle.Link),
    new ButtonBuilder().setURL(SUPPORT).setLabel('Report an issue').setStyle(ButtonStyle.Link),
  ))
  .addTextDisplayComponents(text('-# Powered by Transport for London. Not affiliated with TfL.'));

async function execute(interaction: any) {
  await interaction.reply({ components: [panel], flags: MessageFlags.IsComponentsV2 });
}

export { data, execute };
