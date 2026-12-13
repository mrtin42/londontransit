import { STOPS } from "@/lib/stops";
import { getDepartures } from "@/lib/tfl";

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("stop");
  const stop = STOPS.find((s) => s.slug === slug);
  if (!stop) return Response.json({ error: "Unknown stop" }, { status: 404 });

  try {
    const departures = await getDepartures(stop);
    return Response.json({ departures }, { headers: { "Cache-Control": "public, s-maxage=20, stale-while-revalidate=40" } });
  } catch (error) {
    console.error(`Couldn't get departures for ${stop.slug}:`, error);
    return Response.json({ error: "TfL is unavailable" }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
