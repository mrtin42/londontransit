import { getLineStatuses } from "@/lib/tfl";

export const dynamic = "force-dynamic"; // without this, the answer would be fixed when the site is built

export async function GET() {
  try {
    const lines = await getLineStatuses();
    return Response.json({ lines }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } });
  } catch (error) {
    console.error("Couldn't get line statuses:", error);
    return Response.json({ error: "TfL is unavailable" }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
