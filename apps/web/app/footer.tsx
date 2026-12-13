import { GITHUB_URL, NAV_LINKS } from "@/lib/site";

const links = [
  ...NAV_LINKS,
  { href: GITHUB_URL, label: "GitHub" },
  { href: "/legal/privacy", label: "Privacy Policy" },
  { href: "/legal/terms", label: "Terms of Service" },
];

export default function Footer() {
  return (
    <footer className="bg-night px-5 py-12 text-white md:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 md:flex-row md:justify-between">
        <div className="max-w-xl space-y-4 text-sm text-white/70">
          <p>
            © {new Date().getFullYear()} LondonTransit, a <a href="https://md3v.co.uk" className="text-white underline underline-offset-4 hover:text-violet">MartinDEV</a> project. Hero image © 2024 <a href="https://md3v.co.uk" className="text-white underline underline-offset-4 hover:text-violet">MartinDEV</a>.
          </p>
          <p>
            LondonTransit uses open data provided by Transport for London (TfL) under the Open Government Licence v3.0. LondonTransit is not affiliated with Transport for London (TfL) or any other government body.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-x-10 gap-y-1 self-start">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="inline-block py-1.5 text-white/85 underline-offset-4 hover:text-white hover:underline">{link.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
