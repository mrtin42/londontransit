import type { Departure, LineStatus, Stop } from "./stops";

const GOOD_SERVICE = [10, 18]; // Good Service, No Issues

// Next's own fetch cache isn't used, as it serves expired answers (however old) to the first visitor after a quiet spell.
// for live times, no answer is better than an old one
const cache = new Map<string, { expires: number; answer: Promise<any> }>();

async function request(path: string): Promise<any> {
  const url = new URL(`https://api.tfl.gov.uk${path}`);
  if (process.env.TFL_APP_KEY) url.searchParams.set("app_key", process.env.TFL_APP_KEY);
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(6_000) });
  if (!response.ok) throw new Error(`TfL responded with HTTP ${response.status}`);
  return response.json();
}

// the promise itself is kept, so people arriving at the same moment share one request
function tflGet(path: string, seconds: number): Promise<any> {
  const saved = cache.get(path);
  if (saved && saved.expires > Date.now()) return saved.answer;

  const answer = request(path);
  cache.set(path, { expires: Date.now() + seconds * 1_000, answer });
  answer.catch(() => cache.set(path, { expires: Date.now() + 5_000, answer })); // try again soon, but don't pester TfL
  return answer;
}

export async function getDepartures(stop: Stop): Promise<Departure[]> {
  const arrivals: any[] = await tflGet(`/StopPoint/${stop.id}/Arrivals`, 20);
  return arrivals
    .map((arrival) => {
      const destination = arrival.destinationName?.replace(/ (Underground|Rail|DLR) Station$/, "");
      return {
        id: `${arrival.vehicleId}-${arrival.lineId}-${arrival.expectedArrival}`,
        route: arrival.lineName ?? "",
        // for buses, 'towards' describes the stop rather than the bus
        destination: (stop.kind === "bus" ? destination : arrival.towards || destination) || "Check front of train",
        due: Date.parse(arrival.expectedArrival),
      };
    })
    .filter((departure) => Number.isFinite(departure.due))
    .sort((a, b) => a.due - b.due)
    .slice(0, 12);
}

export async function getLineStatuses(): Promise<LineStatus[]> {
  const lines: any[] = await tflGet("/Line/Mode/tube,overground,elizabeth-line,dlr,tram/Status", 60);
  return lines.map((line) => {
    const problems = (line.lineStatuses ?? []).filter((status: any) => !GOOD_SERVICE.includes(status.statusSeverity));
    const descriptions = [...new Set<string>(problems.map((status: any) => status.statusSeverityDescription))];
    return {
      id: line.id,
      name: line.name.replace(/ line$/, ""),
      status: descriptions.join(", ") || "Good Service",
      good: problems.length === 0,
    };
  });
}
