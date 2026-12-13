import { isNotFound, tflGet } from '@/utils/tfl/client';

/**
 * how TfL models bus stops:
 * - a STOP is one physical pole on one side of the road (490000055A). only these have arrivals
 * - a GROUP is a set of stops sharing a name (490G00014648). asking for a group's arrivals returns an empty list rather than an error, so it has to be swapped for one of the stops inside of it
 * search returns a mixture of the two.
 */

export type BusStop = { id: string; name: string; letter?: string; towards?: string; lines: string[] };
export type SearchResult = { id: string; name: string; letter?: string; towards?: string; isGroup: boolean };
export type Arrival = { vehicleId: string; lineName: string; destinationName?: string; timeToStation: number };

const STOP_TYPES = ['NaptanPublicBusCoachTram', 'NaptanCoachBay', 'NaptanCoachVariableBay']; // street stops and bus station bays
// ids start with an area code: 490 is Greater London, but TfL buses also run outside of it (210 Hertfordshire, 240 Kent...)
const ID_FORMAT = /^\d{3}[0-9A-Z]{2,20}$/i;
export const isStopId = (id: string) => ID_FORMAT.test(id);
// a G after the area code means group. this includes stations (940G...), which contain the bus stops outside of them
export const isGroupId = (id: string) => /^\d{3}G/i.test(id);

const MIN_QUERY_LENGTH = 2;
const CACHE_MS = 24 * 60 * 60_000; // names and letters hardly ever change
const CACHE_LIMIT = 500;

const cache = new Map<string, { stops: BusStop[]; expires: number }>();

// stops without a letter show a compass bearing such as '->N' instead
export function formatLetter(letter?: string): string | undefined {
  if (!letter) return undefined;
  return letter.startsWith('->') ? `${letter.slice(2)}-bound` : `Stop ${letter}`;
}

export async function searchStops(query: string, options: { timeout?: number; attempts?: number } = {}): Promise<SearchResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < MIN_QUERY_LENGTH) return [];
  let response: any;
  try {
    response = await tflGet(['StopPoint', 'Search', trimmed], {
      params: { modes: 'bus', includeHubs: false, maxResults: 25 },
      ...options,
    });
  } catch (error) {
    if (isNotFound(error)) return [];
    throw error;
  }
  const matches: any[] = (response?.matches ?? []).filter((match: any) => match?.name && ID_FORMAT.test(match.id ?? ''));
  return uniqueById(matches)
    .slice(0, 25) // discord cap
    .map(match => ({
      id: match.id,
      name: match.name.replace(/\s+/g, ' '),
      letter: match.stopLetter,
      towards: match.towards,
      isGroup: isGroupId(match.id),
    }));
}

// catch duplicates 
function uniqueById<T extends { id: string }>(items: T[]): T[] {
  return [...new Map(items.map(item => [item.id, item])).values()];
}

function findNode(node: any, id: string): any {
  if (!node || node.naptanId === id) return node;
  for (const child of node.children ?? []) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return undefined;
}

function toStop(node: any): BusStop {
  return {
    id: node.naptanId,
    name: (node.commonName ?? 'Bus stop').replace(/\s+/g, ' '),
    letter: node.stopLetter,
    towards: node.additionalProperties?.find((p: any) => p.key === 'Towards')?.value || undefined,
    lines: (node.lines ?? []).map((line: any) => line.name),
  };
}

function collectStops(node: any): BusStop[] {
  const inUse = STOP_TYPES.includes(node.stopType) && node.lines?.length; // stops without routes are out of use
  return [...(inUse ? [toStop(node)] : []), ...(node.children ?? []).flatMap(collectStops)];
}


export async function getStops(id: string): Promise<BusStop[]> {
  if (!ID_FORMAT.test(id)) return [];
  const cached = cache.get(id);
  if (cached && cached.expires > Date.now()) return cached.stops;

  let response: any;
  try {
    response = await tflGet(['StopPoint', id]);
  } catch (error) {
    if (isNotFound(error)) return [];
    throw error;
  }
  
  const node = findNode(response, id);
  let stops: BusStop[] = [];
  if (node) stops = isGroupId(id) ? uniqueById(collectStops(node)) : [toStop(node)];
  if (cache.size >= CACHE_LIMIT) cache.clear();
  cache.set(id, { stops, expires: Date.now() + CACHE_MS });
  return stops;
}

export async function getArrivals(stopId: string): Promise<Arrival[]> {
  if (!ID_FORMAT.test(stopId)) return [];
  let arrivals: Arrival[];
  try {
    arrivals = await tflGet<Arrival[]>(['StopPoint', stopId, 'Arrivals']);
  } catch (error) {
    if (isNotFound(error)) return [];
    throw error;
  }
  return [...(arrivals ?? [])].sort((a, b) => a.timeToStation - b.timeToStation);
}
