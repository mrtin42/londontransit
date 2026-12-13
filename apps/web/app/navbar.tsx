import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars } from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import { INVITE_URL, NAV_LINKS } from "@/lib/site";

export default function Navbar() {
  return (
    <header className="fixed inset-x-0 top-0 z-50 p-3 md:p-4">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-xl border border-white/15 bg-navy py-1 pr-2 pl-1 text-white shadow-lg shadow-black/25"
      >
        <Link href="/" className="shrink-0 rounded-lg">
          <img className="h-9 md:h-12" src="/brand/lt.svg" alt="LondonTransit home" />
        </Link>
        <div className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="rounded-lg px-3 py-2 font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white">
              {link.label}
            </a>
          ))}
          <a href={INVITE_URL} target="_blank" rel="noopener noreferrer" className="ml-2 rounded-lg bg-edge px-4 py-2 font-bold text-ink transition-colors hover:bg-[#ffe06a]">
            Add to Discord
          </a>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="Open menu" className="flex size-11 items-center justify-center rounded-lg hover:bg-white/10 md:hidden">
            <FontAwesomeIcon icon={faBars} className="text-xl" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={10} className="w-56 rounded-xl border-white/15 bg-navy p-2 text-white">
            {NAV_LINKS.map((link) => (
              <DropdownMenuItem key={link.href} asChild className="rounded-lg px-3 py-3 text-base focus:bg-white/10 focus:text-white">
                <a href={link.href}>{link.label}</a>
              </DropdownMenuItem>
            ))}
            <DropdownMenuItem asChild className="mt-1 justify-center rounded-lg bg-edge px-3 py-3 text-base font-bold text-ink focus:bg-[#ffe06a] focus:text-ink">
              <a href={INVITE_URL} target="_blank" rel="noopener noreferrer">Add to Discord</a>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </nav>
    </header>
  );
}
