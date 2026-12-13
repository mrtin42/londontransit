"use client";

import { useEffect, useState } from "react";
import { STOPS, type Departure } from "@/lib/stops";

const ROWS = 4;
const REFRESH_MS = 30_000;

const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", second: "2-digit" });

type Board = { slug: string; departures: Departure[] } | { slug: string; failed: true };

function wait(due: number, now: number) {
  const minutes = Math.floor((due - now) / 60_000);
  return minutes < 1 ? "Due" : `${minutes} min${minutes === 1 ? "" : "s"}`;
}

export default function DepartureBoard() {
  const [slug, setSlug] = useState<string>(STOPS[0].slug);
  const [board, setBoard] = useState<Board>();
  const [now, setNow] = useState<number>(); // unknown until the page is in a browser

  const stop = STOPS.find((s) => s.slug === slug)!;

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      if (document.hidden) return; // nobody's looking
      try {
        const response = await fetch(`/api/board?stop=${slug}`, { signal: controller.signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const { departures } = await response.json();
        setBoard({ slug, departures });
      } catch {
        // one failed refresh doesn't mean what's already on the board is wrong
        if (!controller.signal.aborted) setBoard((old) => (old?.slug === slug && "departures" in old ? old : { slug, failed: true }));
      }
    };
    load();
    const timer = setInterval(load, REFRESH_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, [slug]);

  const current = board?.slug === slug ? board : undefined;
  const rows = current && "departures" in current && now ? current.departures.filter((d) => d.due > now - 20_000).slice(0, ROWS) : [];

  let message = "";
  if (!current || !now) message = "Please wait...";
  else if ("failed" in current) message = "Live times unavailable";
  else if (rows.length === 0) message = "No departures due";

  return (
    <div className="w-full max-w-[34rem]">
      <section
        aria-label={`Live departures from ${stop.name}`}
        className="rounded-md bg-gradient-to-b from-[#50515a] to-[#2c2d34] p-2.5 shadow-2xl shadow-black/60 ring-1 ring-white/15 sm:p-3"
      >
        <div className="led-panel led rounded-sm px-2.5 pt-2 pb-2.5 text-[0.95rem] leading-[1.45] sm:px-4 sm:text-[1.45rem]">
          <div className="truncate text-[0.85em] text-[#f0a030]">{stop.name}</div>
          <ol className="relative">
            {Array.from({ length: ROWS }, (_, i) => {
              const row = rows[i];
              if (!row) return <li key={i} aria-hidden className="h-[1.45em]">{i === 0 && message ? "" : " "}</li>;
              return (
                <li key={row.id} className="led-row flex h-[1.45em] gap-2 sm:gap-3" style={{ "--row": i } as React.CSSProperties}>
                  <span className={stop.kind === "bus" ? "w-[3.2ch] shrink-0" : "w-[1.2ch] shrink-0"}>{stop.kind === "bus" ? row.route : i + 1}</span>
                  <span className="min-w-0 flex-1 truncate">{row.destination}</span>
                  <span className="shrink-0">{wait(row.due, now!)}</span>
                </li>
              );
            })}
            {message && <li role="status" className="absolute inset-x-0 top-0">{message}</li>}
          </ol>
          <div className="text-center tabular-nums" aria-hidden>{now ? clock.format(now) : " "}</div>
        </div>
      </section>

      <p className="mt-4 text-sm text-white/80">
        {current && "failed" in current ? "TfL isn't answering right now." : "This is live."} In Discord: <code className="command">/arrivals {stop.kind}</code>
      </p>
      <div role="group" aria-label="Choose a stop" className="mt-3 flex flex-wrap gap-2">
        {STOPS.map((s) => (
          <button
            key={s.slug}
            type="button"
            aria-pressed={s.slug === slug}
            onClick={() => setSlug(s.slug)}
            className="min-h-10 cursor-pointer rounded-lg border border-white/25 bg-night/70 px-3 text-sm font-medium text-white transition-colors hover:border-white/60 aria-pressed:border-edge aria-pressed:bg-edge aria-pressed:text-ink"
          >
            {s.kind === "bus" ? "Euston (bus)" : s.name.replace(" St. Pancras", "")}
          </button>
        ))}
      </div>
    </div>
  );
}
