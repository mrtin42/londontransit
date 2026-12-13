import { AUTOCOMPLETE, tflGet } from '@/utils/tfl/client';
import { reportError } from '@/utils/errors/report';

export type Dock = { id: string; name: string; words: string[] };

const REFRESH_AFTER_MS = 60 * 60_000; // docks open and close rarely, and the bike counts are fetched fresh when one is picked
const MAX_CHOICES = 25; // set by discord

let docks: Dock[] | null = null;
let fetchedAt = 0;
let loading: Promise<void> | null = null;

const normalise = (value: string) => value.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);

// names with a stray space before the comma, like "River Street , Clerkenwell". don't know why this happens
export const tidyName = (name: string) => name.replace(/\s+,/g, ',').replace(/\s{2,}/g, ' ').trim();

export const isDockId = (value: string) => /^BikePoints_\d{1,6}$/.test(value);

/** Fetch the list of every dock (about 800) in the background. Only one fetch runs at a time. */
function loadDocks(): Promise<void> {
  loading ??= tflGet<any[]>(['BikePoint'])
    .then(all => {
      docks = all
        .filter(dock => isDockId(dock?.id) && dock.commonName)
        .map(dock => {
          const name = tidyName(dock.commonName);
          return { id: dock.id, name, words: normalise(name) };
        });
      fetchedAt = Date.now();
    })
    .catch(error => { void reportError(error, 'Error fetching the list of cycle docks'); })
    .finally(() => { loading = null; });
  return loading;
}

function rank(dock: Dock, query: string[], joined: string): number {
  // every word typed has to start one of the dock's words, so "riv st" finds "River Street"
  if (!query.every(q => dock.words.some(w => w.startsWith(q)))) return -1;
  if (dock.words.join(' ').startsWith(joined)) return 0; // the dock's name starts with what was typed
  if (dock.words[0].startsWith(query[0])) return 1;
  return 2;
}

export function matchDocks(all: Dock[], input: string): Dock[] {
  const query = normalise(input);
  if (query.length === 0) return [];
  const joined = query.join(' ');
  return all
    .map(dock => ({ dock, score: rank(dock, query, joined) }))
    .filter(({ score }) => score >= 0)
    .sort((a, b) => a.score - b.score || a.dock.name.localeCompare(b.dock.name))
    .slice(0, MAX_CHOICES)
    .map(({ dock }) => dock);
}

// this uses a memory-cached list of docks cause i couldn't find a tfl api that searches them.
export async function suggestDocks(input: string): Promise<{ name: string; value: string }[]> {
  if (!docks || Date.now() - fetchedAt > REFRESH_AFTER_MS) void loadDocks();

  let found: Dock[];
  if (docks) {
    found = matchDocks(docks, input);
  } else {
    // the list hasn't arrived yet (just after starting up), so ask TfL to search instead
    if (!input.trim()) return [];
    try {
      const results = await tflGet<any[]>(['BikePoint', 'Search'], { params: { query: input }, ...AUTOCOMPLETE });
      found = (results ?? [])
        .filter(dock => isDockId(dock?.id) && dock.commonName)
        .slice(0, MAX_CHOICES)
        .map(dock => ({ id: dock.id, name: tidyName(dock.commonName), words: [] }));
    } catch (error) {
      void reportError(error, 'Error searching cycle docks for autocomplete');
      return [];
    }
  }
  return found.map(dock => ({ name: dock.name.slice(0, 100), value: dock.id }));
}

// start fetching the list as soon as the bot starts, so suggestions are ready before anyone asks
void loadDocks();
