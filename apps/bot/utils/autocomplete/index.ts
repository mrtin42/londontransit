import { AUTOCOMPLETE, tflGet } from '../tfl/client';
import { reportError } from '../errors/report';

type StationChoice = {
  name: string;
  id: string;
}

export function isAutocompleteChoice(choice: string) {
  return choice.startsWith('auto:');
}

export async function station(query: string): Promise<StationChoice[]> {
  if (!query) return [];
  try {
    const response = await tflGet(['StopPoint', 'Search', query], {
      params: { modes: 'tube,overground,dlr,elizabeth-line,tram,national-rail', includeHubs: false },
      ...AUTOCOMPLETE,
    });
    /**
     * bus stops handled seperately (see commands/arrivals/bus), as they are structured differently
     * hubs cause disambiguation issues in journey planning. for the time being, we will not include them in autocomplete results
     * - in the future, they'll be available for next arrivals and other commands so as to merge arrivals from multiple modes
     * - this is because hubs serve as a parent for multiple stops which are effectively the same stop, but with different IDs
     * - for example, 'Tottenham Court Road' is a hubthat contains:
     *     *   - 'Tottenham Court Road Underground Station': 940GZZLUTCR // as mentioned, the tube station
     *     *   - 'Tottenham Court Road': 910GTOTCTRD // the elizabeth line station, which is classed as a national rail station
     */
    return (response?.matches ?? [])
      .filter((match: any) => match?.name && match.id?.startsWith('9')) // anything else isnt a station's NAPTAN ID, so we should not use it
      .slice(0, 25)
      .map((match: any) => ({
        name: match.name.slice(0, 100),
        id: `auto:${match.id}`, // prefix with 'auto:' to indicate this is an autocomplete result. that way, we can differentiate it from a free-string search and stop those from being used in the plan-a-journey command. i dont know if there is a better way to do this
      }));
  } catch (error) {
    void reportError(error, 'Error fetching station autocomplete');
  }
  return [];
}
