import { EmbedBuilder } from 'discord.js';
import { isNotFound, tflGet } from '@/utils/tfl/client';

const data = {
  name: 'locatebus',
  description: 'get the current state of a bus from its registration plate',
  options: [
    {
      name: 'registration',
      description: 'the registration plate (no spaces e.g LX09AYN or LTZ1748)',
      type: 3,
      required: true
    }
  ],
  "integration_types": [0,1],
  "contexts": [0,1,2]
};

async function execute(interaction: any) {
  await interaction.deferReply();
  const regPlate = interaction.options.getString('registration').replace(/\s/g, '').toUpperCase();

  let arrivals: any[] = [];
  try {
    arrivals = await tflGet(['Vehicle', regPlate, 'Arrivals']);
  } catch (error) {
    if (!isNotFound(error)) throw error; // handled and reported centrally
  }

  // TfL doesn't guarantee an order, so find the soonest stop
  const busData = [...(arrivals ?? [])].sort((a, b) => a.timeToStation - b.timeToStation)[0];
  if (!busData) {
    await interaction.editReply('No data. Either the bus is not in service or you have entered an invalid registration plate.');
    return;
  }

  const approxArrival = busData.timeToStation < 60
    ? `**less than a minute**`
    : `approximately **${Math.floor(busData.timeToStation / 60)} minute(s)**`;

  const embed = new EmbedBuilder()
    .setAuthor({ name: 'Vehicle Search', iconURL: `https://bird-with-down-syndrome.londontransit.org.uk/tfl/brand/bus-roundel.png` })
    .setColor(0xE1251B)
    .setTitle(`${busData.vehicleId} is currently operating the ${busData.lineName} to ${busData.destinationName}`)
    .setDescription(`The next stop will be **${busData.stationName}**\nIt should arrive in ${approxArrival}`);

  await interaction.editReply({ embeds: [embed] });
}

export { data, execute };
