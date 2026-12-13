import Link from "next/link";

export default function NotFound() {
  return (
    <main className="bg-night px-5 pb-24 text-white">
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <div aria-hidden className="flex h-32 w-full justify-between px-[18%]">
          <span className="w-2.5 bg-gradient-to-r from-[#24252b] via-[#5a5b65] to-[#24252b]" />
          <span className="w-2.5 bg-gradient-to-r from-[#24252b] via-[#5a5b65] to-[#24252b]" />
        </div>
        <div aria-hidden className="w-full rounded-md bg-gradient-to-b from-[#50515a] to-[#2c2d34] p-3 shadow-2xl ring-1 ring-white/15">
          <div className="led-panel led rounded-sm px-4 py-3 text-left text-xl leading-normal sm:text-2xl">
            <div className="led-row flex justify-between gap-3" style={{ "--row": 0 } as React.CSSProperties}><span>1 Not In Service</span><span>404</span></div>
            <div className="led-row flex justify-between gap-3" style={{ "--row": 1 } as React.CSSProperties}><span>2 Homepage</span><span>Due</span></div>
          </div>
        </div>
        <h1 className="mt-10 text-4xl font-bold tracking-tight md:text-5xl">This page isn't in service</h1>
        <p className="mt-3 text-lg text-white/80">It doesn't exist, or it's been moved somewhere else.</p>
        <Link href="/" className="button button-primary mt-8">Change here for the homepage</Link>
      </div>
    </main>
  );
}
