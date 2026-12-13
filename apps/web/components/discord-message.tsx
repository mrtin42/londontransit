// a recreation of the bot's replies. unlike screenshots, these can be read by screen readers and updated with the bot
type Props = { command: string; option?: string; accent?: string; children: React.ReactNode; buttons?: string[] };

export default function DiscordMessage({ command, option, accent, children, buttons }: Props) {
  return (
    <figure className="overflow-hidden rounded-xl bg-[#1e1f27] text-[#dfe1e8] shadow-xl shadow-navy/20 ring-1 ring-navy/20">
      <figcaption className="border-b border-white/10 px-4 py-2.5 font-mono text-[0.82rem] text-white">
        /{command} {option && <span className="text-[#a9adc1]">{option}</span>}
      </figcaption>
      <div className="flex gap-3 p-4">
        <svg viewBox="0 0 40 40" aria-hidden className="hidden size-10 shrink-0 sm:block rounded-full bg-[#77716a]">
          <path d="M12 8h16l8 12-8 12H12L4 20z" fill="#f00" />
          <path d="M0 16.5h40v7H0z" fill="#0a1357" />
          <path d="m17 18-3 2 3 2" fill="none" stroke="#cb6ce6" strokeWidth="2" />
          <path d="m23 18 3 2-3 2" fill="none" stroke="#0097b2" strokeWidth="2" />
        </svg>
        <div className="min-w-0 flex-1">
          <p className="mb-2 flex items-center gap-2 font-medium text-white">
            LondonTransit <span className="rounded bg-[#5865f2] px-1.5 py-px text-[0.65rem] font-bold tracking-wide">APP</span>
          </p>
          <div className="rounded-lg border border-white/10 bg-[#282932] p-4 text-[0.95rem] leading-relaxed max-sm:p-3" style={accent ? { borderLeft: `4px solid ${accent}` } : undefined}>
            {children}
          </div>
          {buttons && (
            <div aria-hidden className="mt-2 flex flex-wrap gap-2">
              {buttons.map((label) => <span key={label} className="rounded-lg bg-[#3b3c47] px-3.5 py-1.5 text-sm font-medium text-white">{label}</span>)}
            </div>
          )}
        </div>
      </div>
    </figure>
  );
}
