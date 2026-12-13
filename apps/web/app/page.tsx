import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDiscord } from "@fortawesome/free-brands-svg-icons";
import DepartureBoard from "@/components/departure-board";
import DiscordMessage from "@/components/discord-message";
import NetworkStatus from "@/components/network-status";
import { DONATE_URL, INVITE_URL } from "@/lib/site";
import hero from "@/public/brand/hero.jpg";
import profile from "@/public/demo/profile.png";

const Title = ({ children }: { children: React.ReactNode }) => <p className="mb-1 text-lg font-bold text-white">{children}</p>;
const Small = ({ children }: { children: React.ReactNode }) => <p className="mt-3 border-t border-white/10 pt-2 text-xs text-[#a9adc1]">{children}</p>;
const Dot = ({ colour }: { colour: string }) => <span aria-hidden className="mr-2 inline-block size-3 rounded-sm ring-1 ring-white/30" style={{ background: colour }} />;

// what the bot replies with, in the same words that it uses
const stops = [
  {
    name: "Station arrivals",
    text: "The next trains at any Tube, Overground, Elizabeth line, DLR or tram stop. See everything at once, or pick out just the line and direction you need.",
    message: (
      <DiscordMessage command="arrivals rail" option="station: Oxford Circus" buttons={["Victoria ▾", "All directions ▾", "Refresh"]}>
        <Title>Next arrivals at Oxford Circus Underground Station</Title>
        <p className="font-bold text-white"><Dot colour="#039be5" />Victoria</p>
        <p><b>Northbound</b> (Platform 6)</p>
        <p>Walthamstow Central - <b>Due</b></p>
        <p>Walthamstow Central - 4 min</p>
        <p className="mt-2"><b>Southbound</b> (Platform 5)</p>
        <p>Brixton - <b>Due</b></p>
        <p>Brixton - 3 min</p>
        <Small>Updated just now • Powered by Transport for London</Small>
      </DiscordMessage>
    ),
  },
  {
    name: "Bus arrivals",
    isNew: true,
    text: "Live times for any TfL bus stop. Search by name, or type the five-digit code on the stop itself. Refresh without sending the command again.",
    message: (
      <DiscordMessage command="arrivals bus" option="stop: 51664" accent="#e1251b" buttons={["Refresh"]}>
        <Title>Euston Station (Stop H)</Title>
        <p className="mb-2 text-sm">Towards Baker Street Or Tottenham Court Road</p>
        <p><b>73</b> to Oxford Circus - <b>Due</b></p>
        <p><b>390</b> to Victoria - 1 min</p>
        <p><b>18</b> to Sudbury - 2 min</p>
        <p><b>205</b> to Marble Arch - 9 min</p>
        <Small>Updated just now • Powered by Transport for London</Small>
      </DiscordMessage>
    ),
  },
  {
    name: "Journey planner",
    text: "Fare, duration and every change along the way, with a button to open the same trip on TfL's website.",
    message: (
      <DiscordMessage command="journey" option="from: Colliers Wood to: Lewisham" buttons={["View on tfl.gov.uk ↗"]}>
        <Title>Colliers Wood Underground Station to Lewisham Station</Title>
        <p><b>Adult fare:</b> £5.40 (Off Peak)</p>
        <p className="mb-2"><b>Duration:</b> 50 minutes</p>
        <p><Dot colour="#000" /><b>Northern line:</b> 22 minutes to London Bridge</p>
        <p><Dot colour="#fff" /><b>Southeastern:</b> 8 minutes to Lewisham</p>
        <p><b>Walking</b></p>
      </DiscordMessage>
    ),
  },
  {
    name: "Line status",
    text: "What's gone wrong and where, for one line or the whole network. Works for bus routes and river services too.",
    message: (
      <DiscordMessage command="status line" option="line: Northern" accent="#1a53ff">
        <Title>TfL Line Status - Northern</Title>
        <p className="font-bold text-white">Minor Delays</p>
        <p>Northern Line: Minor delays due to an earlier points failure at Golders Green.</p>
        <Small>Powered by Transport for London</Small>
      </DiscordMessage>
    ),
  },
  {
    name: "Bus tracking",
    text: "Seen a bus worth following? Give the bot its number plate to find out where it's going and where it'll stop next.",
    message: (
      <DiscordMessage command="locatebus" option="registration: LTZ1019" accent="#e1251b">
        <p className="mb-1 text-sm font-medium">Vehicle Search</p>
        <Title>LTZ1019 is currently operating the 24 to Pimlico</Title>
        <p>The next stop will be <b>Cambridge Circus</b></p>
        <p>It should arrive in approximately <b>2 minute(s)</b></p>
      </DiscordMessage>
    ),
  },
  {
    name: "Cycle docks",
    text: "Check for a bike, or an e-bike, before you walk to the dock.",
    message: (
      <DiscordMessage command="cycledock" option="dock: Waterloo" accent="#000f9f">
        <p className="mb-1 text-sm font-medium">Cycle Dock Information</p>
        <Title>Waterloo Station 3, Waterloo</Title>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6">
          <dt className="font-bold text-white">Docked Bikes</dt><dd>33</dd>
          <dt className="font-bold text-white">Docked Bikes (E-Bikes)</dt><dd>4</dd>
          <dt className="font-bold text-white">Total Docks</dt><dd>35</dd>
        </dl>
      </DiscordMessage>
    ),
  },
];

function AddButton() {
  return (
    <a href={INVITE_URL} target="_blank" rel="noopener noreferrer" className="button button-primary">
      <FontAwesomeIcon icon={faDiscord} className="text-xl" />
      Add to Discord
    </a>
  );
}

export default function Home() {
  return (
    <main>
      <section className="relative isolate flex min-h-svh flex-col overflow-hidden bg-night text-white">
        <Image
          src={hero}
          alt="A 1960s Tube train standing at a platform at night."
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="-z-20 object-cover object-[62%_60%]"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,#060025_2%,rgb(6_0_37/0.78)_34%,rgb(6_0_37/0.45)_68%,rgb(6_0_37/0.65))]" />
        <div className="mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 gap-10 px-5 pb-12 md:px-8 lg:grid-cols-[1fr_minmax(0,34rem)] lg:gap-12">
          <div className="order-2 self-end lg:order-1 lg:pt-40">
            <h1 className="text-5xl leading-[0.98] font-bold tracking-tight text-balance sm:text-6xl xl:text-7xl">Next stop: your server.</h1>
            <p className="mt-5 max-w-md text-lg text-white/90">
              LondonTransit brings live Transport for London data to Discord. Trains, buses, bikes and whatever the Northern line is doing today.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <AddButton />
              <a href="#commands" className="button button-outline">See the commands</a>
            </div>
          </div>
          <div className="order-1 flex flex-col items-center lg:order-2 lg:items-end">
            {/* the board hangs from the roof of the page */}
            <div aria-hidden className="flex h-24 w-full max-w-[34rem] justify-between px-[18%] md:h-32">
              <span className="w-2.5 bg-gradient-to-r from-[#24252b] via-[#5a5b65] to-[#24252b]" />
              <span className="w-2.5 bg-gradient-to-r from-[#24252b] via-[#5a5b65] to-[#24252b]" />
            </div>
            <DepartureBoard />
          </div>
        </div>
      </section>
      <div className="platform-edge" aria-hidden />

      <section id="commands" aria-labelledby="commands-title" className="bg-enamel px-5 py-16 text-ink md:px-8 md:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 id="commands-title" className="max-w-3xl text-3xl font-bold tracking-tight text-balance text-navy md:text-5xl">Calling at trains, buses, bikes and your group chat</h2>
          <p className="mt-4 max-w-2xl text-lg text-slate">
            Over 50 servers already use LondonTransit. Whether you commute, visit or just really like trains, here's what it can tell you. The replies below are examples.
          </p>

          <ol className="track relative mt-14 space-y-16 md:space-y-24">
            <li aria-hidden className="absolute top-3 bottom-0 left-[13px] w-2.5 -translate-x-1/2 overflow-hidden rounded-full bg-navy/15">
              <span className="track-progress block h-full bg-navy" />
            </li>
            {stops.map((stop) => (
              <li key={stop.name} className="relative grid grid-cols-1 gap-6 pl-10 md:pl-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
                <span aria-hidden className="absolute top-1 left-0 size-[26px] rounded-full border-[6px] border-navy bg-white" />
                <div>
                  <h3 className="flex flex-wrap items-center gap-3 text-2xl font-bold text-navy md:text-3xl">
                    {stop.name}
                    {stop.isNew && <span className="rounded-md bg-edge px-2 py-0.5 text-sm text-ink">New</span>}
                  </h3>
                  <p className="mt-2 max-w-md text-lg text-slate">{stop.text}</p>
                </div>
                {stop.message}
              </li>
            ))}
          </ol>
          <p className="mt-16 pl-10 md:pl-16">
            <a href="/docs" className="text-lg font-bold text-navy underline decoration-violet decoration-2 underline-offset-4 hover:decoration-4">Read the documentation</a>
          </p>
        </div>
      </section>

      <NetworkStatus />

      <section aria-labelledby="add" className="overflow-hidden bg-navy px-5 text-white md:px-8">
        <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1fr_auto] lg:gap-20">
          <div className="py-16 md:py-24">
            <h2 id="add" className="text-3xl font-bold tracking-tight text-balance md:text-5xl">This is your stop</h2>
            <p className="mt-4 max-w-xl text-lg text-white/85">
              LondonTransit is free to use, and will always be free to use. Add it wherever suits you:
            </p>
            <dl className="mt-6 grid max-w-2xl gap-x-10 gap-y-5 sm:grid-cols-2">
              <div className="border-t-4 border-violet pt-3">
                <dt className="text-xl font-bold">To your server</dt>
                <dd className="mt-1 text-white/80">Everyone in it can use every command.</dd>
              </div>
              <div className="border-t-4 border-teal pt-3">
                <dt className="text-xl font-bold">To your account</dt>
                <dd className="mt-1 text-white/80">Use it in any server, DM or group DM. In servers with over 25 members, replies are private unless the bot is there too.</dd>
              </div>
            </dl>
            <div className="mt-9 flex flex-wrap gap-3">
              <AddButton />
              <a href={DONATE_URL} target="_blank" rel="noopener noreferrer" className="button button-outline">Support us on Buy Me a Coffee</a>
            </div>
            <p className="mt-4 max-w-xl text-sm text-white/70">Donations keep the bot running and pay for new features.</p>
          </div>
          <Image
            src={profile}
            alt="LondonTransit's profile in the Discord app on a phone."
            sizes="300px"
            className="hidden w-[300px] self-end pt-10 lg:block"
          />
        </div>
      </section>
    </main>
  );
}
