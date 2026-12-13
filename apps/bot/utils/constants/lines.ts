/**
 * Every TfL line except buses. These change every few years at most, so they're kept here instead of being fetched:
 * autocomplete has to be answered within 3 seconds, and TfL can take longer than that to list them.
 * To check for changes: https://api.tfl.gov.uk/Line/Mode/tube,overground,dlr,elizabeth-line,tram,cable-car,river-bus
 */
export type Line = { id: string; name: string; mode: string };

export const lines: Line[] = [
  { id: 'bakerloo', name: 'Bakerloo line', mode: 'Tube' },
  { id: 'central', name: 'Central line', mode: 'Tube' },
  { id: 'circle', name: 'Circle line', mode: 'Tube' },
  { id: 'district', name: 'District line', mode: 'Tube' },
  { id: 'hammersmith-city', name: 'Hammersmith & City line', mode: 'Tube' },
  { id: 'jubilee', name: 'Jubilee line', mode: 'Tube' },
  { id: 'metropolitan', name: 'Metropolitan line', mode: 'Tube' },
  { id: 'northern', name: 'Northern line', mode: 'Tube' },
  { id: 'piccadilly', name: 'Piccadilly line', mode: 'Tube' },
  { id: 'victoria', name: 'Victoria line', mode: 'Tube' },
  { id: 'waterloo-city', name: 'Waterloo & City line', mode: 'Tube' },
  { id: 'liberty', name: 'Liberty line', mode: 'Overground' },
  { id: 'lioness', name: 'Lioness line', mode: 'Overground' },
  { id: 'mildmay', name: 'Mildmay line', mode: 'Overground' },
  { id: 'suffragette', name: 'Suffragette line', mode: 'Overground' },
  { id: 'weaver', name: 'Weaver line', mode: 'Overground' },
  { id: 'windrush', name: 'Windrush line', mode: 'Overground' },
  { id: 'elizabeth', name: 'Elizabeth line', mode: 'Rail' },
  { id: 'dlr', name: 'DLR', mode: 'Docklands Light Railway' },
  { id: 'tram', name: 'London Trams', mode: 'Tram' },
  { id: 'london-cable-car', name: 'London Cable Car', mode: 'Cable car' },
  { id: 'rb1', name: 'RB1', mode: 'River bus' },
  { id: 'rb4', name: 'RB4', mode: 'River bus' },
  { id: 'rb6', name: 'RB6', mode: 'River bus' },
  { id: 'woolwich-ferry', name: 'Woolwich Ferry', mode: 'River' },
];
