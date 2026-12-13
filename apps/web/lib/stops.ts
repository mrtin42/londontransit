// the stops people can choose on the homepage's board.
// the API only accepts these, so that nobody can use the website as a free proxy to TfL
export const STOPS = [
  { slug: "oxford-circus", id: "940GZZLUOXC", name: "Oxford Circus", kind: "rail" },
  { slug: "kings-cross", id: "940GZZLUKSX", name: "King's Cross St. Pancras", kind: "rail" },
  { slug: "loughton", id: "940GZZLULGN", name: "Loughton", kind: "rail" },
  { slug: "colliers-wood", id: "940GZZLUCSD", name: "Colliers Wood", kind: "rail" },
  { slug: "euston-bus", id: "490000077H", name: "Euston Station (Stop H)", kind: "bus" },
] as const;

export type Stop = (typeof STOPS)[number];
export type Departure = { id: string; route: string; destination: string; due: number };
export type LineStatus = { id: string; name: string; status: string; good: boolean };
