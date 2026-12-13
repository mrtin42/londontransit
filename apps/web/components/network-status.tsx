"use client";

import { useEffect, useState } from "react";
import { LINE_COLOURS } from "@/lib/lines";
import type { LineStatus } from "@/lib/stops";

export default function NetworkStatus() {
  const [lines, setLines] = useState<LineStatus[]>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/status", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`))))
      .then(({ lines }) => setLines(lines))
      .catch(() => !controller.signal.aborted && setFailed(true));
    return () => controller.abort();
  }, []);

  const good = lines?.filter((line) => line.good).length;
  const heading = lines
    ? good === lines.length ? "Good service on every line" : `Good service on ${good} of ${lines.length} lines`
    : "How's the network?";
  // problems first, as that's what people are looking for
  const sorted = lines && [...lines].sort((a, b) => Number(a.good) - Number(b.good));

  return (
    <section aria-labelledby="status" className="bg-night px-5 py-16 text-white md:px-8 md:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h2 id="status" className="text-3xl font-bold tracking-tight text-balance md:text-5xl">{heading}</h2>
          <p className="text-white/75">Right now, from TfL. In Discord: <code className="command">/status network</code></p>
        </div>
        {failed ? (
          <p className="rounded-lg border border-white/20 p-5">TfL isn't answering at the moment, so we can't show the live status. Try reloading the page in a minute.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-x-4 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4" aria-busy={!lines}>
            {(sorted ?? Array.from({ length: 20 }, () => undefined)).map((line, i) => (
              <li key={line?.id ?? i} className="flex min-h-14 items-center gap-3 border-b border-white/12 py-2">
                <span
                  aria-hidden
                  className="h-8 w-2 shrink-0 rounded-full ring-1 ring-white/35"
                  style={{ background: line ? LINE_COLOURS[line.id] ?? "#fff" : "#2a2750" }}
                />
                {line && (
                  <span className="min-w-0 leading-tight">
                    <span className="block font-bold">{line.name}</span>
                    <span className={line.good ? "text-sm text-white/65" : "text-sm font-medium text-edge"}>{line.status}</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
