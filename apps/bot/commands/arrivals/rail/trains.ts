import { isNotFound, tflGet } from '@/utils/tfl/client';

/**
 * how TfL describes direction, which depends on the kind of service:
 * - tube and trams: 'Northbound - Platform 7', where the part before the dash is the direction
 * - elizabeth line, DLR and overground: usually just a platform ('Platform 3' or 'A'), or 'Platform Unknown'
 * - trains ending their journey at the station are given whichever direction they arrive in, which doesn't help anyone board them
 * theres also inbound/outbound but who the hell is gonna know what that means for a given station LOL
 */

export type Train = { destination: string; platform?: string; seconds: number };
export type Direction = { key: string; name: string; platforms: string[]; destinations: string[]; trains: Train[] };
export type Line = { id: string; name: string; mode: string; directions: Direction[] };
export type Station = { id: string; name?: string; lines: Line[] };
export type Filter = { line: string; direction: string };

const GONE_AFTER = 30; // seconds. trains can be a little late to arrive, or to leave
const SAME_TRAIN_WITHIN = 90; // seconds

export const ALL = 'all';
export const TERMINATING = 'terminating';

const STATION_ID = /^9[0-9A-Z]{2,20}$/i;
export const isStationId = (id: string) => STATION_ID.test(id);

const naturally = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true }); // 9 before 10
const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 24);

export function placeName(name?: string): string {
  return (name ?? '').replace(/ (Underground|Rail|DLR) Station$/, '').trim();
}

// the London prefix shows up for some of the NR hubs so strip it out for consistency with the TfL stops 
const samePlace = (a?: string, b?: string) => {
  const [x, y] = [a, b].map(name => placeName(name).toLowerCase().replace(/^london /, ''));
  return x !== '' && x === y;
};

function readPlatform(platformName?: string): { heading?: string; platform?: string } {
  const text = (platformName ?? '').trim();
  if (!text || /unknown/i.test(text)) return {};
  const [, heading, platform] = /^(?:(.+?)\s+-\s+)?(?:Platform\s+)?(.+)$/i.exec(text) ?? [];
  if (heading) return { heading, platform };
  // a direction by itself, without a platform
  return /bound|rail/i.test(platform ?? '') ? { heading: platform } : { platform };
}

function readDirection(arrival: any): { key: string; name: string; platform?: string } {
  const { heading, platform } = readPlatform(arrival.platformName);
  const endsHere = arrival.destinationNaptanId
    ? arrival.destinationNaptanId === arrival.naptanId || samePlace(arrival.destinationName, arrival.stationName)
    : samePlace(arrival.destinationName, arrival.stationName);
  const loops = / loop\b/i.test(arrival.towards ?? ''); // trains to Heathrow Terminal 4 carry on back to London
  if (endsHere && !loops) return { key: TERMINATING, name: 'Terminating here', platform };
  if (heading) return { key: slug(heading), name: heading, platform };
  if (platform) return { key: slug(`platform ${platform}`), name: `Platform ${platform}` };
  // named after its destinations once they're all known
  return { key: slug(arrival.direction || 'other'), name: '' };
}

function secondsUntil(arrival: any, now: number): number {
  const read = (time: unknown) => Date.parse(String(time));
  const expected = read(arrival.expectedArrival);
  // TfL counts timeToStation from when the record was made, which can be over a minute ago
  if (Number.isNaN(expected)) return Number(arrival.timeToStation) || 0;

  // overground and elizabeth line trains starting here never arrive, so TfL says that they're arriving as the record is made.
  // timeToLive is when they leave (checked against TfL's ArrivalDepartures, which it's within a minute of)
  const leaves = read(arrival.timeToLive);
  const recorded = [arrival.timestamp, arrival.timing?.read].map(read).filter(time => !Number.isNaN(time)); // often seconds apart
  const startsHere = expected - Math.max(...recorded) < 15_000 && leaves - expected > 30_000;
  return Math.round(((startsHere ? leaves : expected) - now) / 1_000);
}

export async function getStation(id: string): Promise<Station> {
  let arrivals: any[] = [];
  try {
    arrivals = await tflGet(['StopPoint', id, 'Arrivals']);
  } catch (error) {
    if (!isNotFound(error)) throw error; // handled and reported centrally
  }
  return { id, name: arrivals?.[0]?.stationName, lines: groupTrains(arrivals ?? []) };
}

// sort into lines, then directions, soonest first
export function groupTrains(arrivals: any[], now = Date.now()): Line[] {
  const lines = new Map<string, Line>();
  const seen = new Map<string, Train>();

  const upcoming = arrivals
    .map(arrival => ({ arrival, seconds: secondsUntil(arrival, now) }))
    .filter(({ seconds }) => seconds > -GONE_AFTER)
    .sort((a, b) => a.seconds - b.seconds);

  for (const { arrival, seconds } of upcoming) {
    const lineId = slug(arrival.lineId || 'other');
    const { key, name, platform } = readDirection(arrival);

    // safeguard against undecided platforms
    const identity = [lineId, key, arrival.vehicleId, arrival.destinationNaptanId].join('/');
    const previous = arrival.vehicleId ? seen.get(identity) : undefined;
    if (previous && seconds - previous.seconds < SAME_TRAIN_WITHIN) {
      if (previous.platform !== platform) previous.platform = undefined;
      continue;
    }

    let line = lines.get(lineId);
    if (!line) lines.set(lineId, line = { id: lineId, name: arrival.lineName || 'Unknown Line', mode: arrival.modeName, directions: [] });
    let direction = line.directions.find(d => d.key === key);
    if (!direction) line.directions.push(direction = { key, name, platforms: [], destinations: [], trains: [] });

    // 'towards' is only filled in for some modes (the overground and elizabeth line leave it blank)
    const train: Train = { destination: arrival.towards || placeName(arrival.destinationName) || 'Unknown Destination', platform, seconds };
    direction.trains.push(train);
    seen.set(identity, train);
  }

  const result = [...lines.values()].sort((a, b) => a.name.localeCompare(b.name));
  for (const line of result) {
    for (const direction of line.directions) {
      direction.platforms = [...new Set(direction.trains.flatMap(train => train.platform ?? []))].sort(naturally);
      direction.destinations = [...new Set(direction.trains.map(train => train.destination))];
      direction.name ||= `Towards ${direction.destinations.slice(0, 2).join(' / ')}`;
    }
    const last = (direction: Direction) => Number(direction.key === TERMINATING);
    line.directions.sort((a, b) => last(a) - last(b) || naturally(a.name, b.name));
  }
  return result;
}

export function applyFilter(lines: Line[], filter: Filter): Line[] {
  return lines
    .filter(line => filter.line === ALL || line.id === filter.line)
    .map(line => ({ ...line, directions: line.directions.filter(d => filter.direction === ALL || d.key === filter.direction) }))
    .filter(line => line.directions.length > 0);
}
