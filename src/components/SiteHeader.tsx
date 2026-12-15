import Link from "next/link";
import type { MouseEvent } from "react";
import { paths, site } from "@/content/site";

const profiles = [
  { label: "github", href: site.github },
  { label: "linkedin", href: site.linkedin },
  { label: "huggingface", href: site.huggingface },
];

type Page = "home" | "stack";

/**
 * The top bar, identical on every page so nothing moves between them.
 * Pages that animate to each other pass `onNavigate`; the links still work
 * as plain links for new tabs and without it.
 */
export function SiteHeader({
  current,
  onNavigate,
  onResume,
}: {
  current: Page;
  onNavigate?: (page: Page) => void;
  onResume: () => void;
}) {
  const go = (page: Page) => (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (page !== current && !onNavigate) return;
    e.preventDefault();
    if (page !== current) onNavigate?.(page);
  };
  const tone = (page: Page) => (page === current ? "text-blue" : "hover:text-snow");

  return (
    <header className="flex shrink-0 items-center justify-between gap-4 px-6 py-6 text-xs sm:px-10">
      <Link href={paths.home} onClick={go("home")} className="whitespace-nowrap font-semibold tracking-tight">
        {site.shortName}
        <span className="text-blue">.</span>chauhan
      </Link>
      <nav aria-label="Site" className="flex items-center gap-4 whitespace-nowrap text-dim sm:gap-5">
        {profiles.map((p) => (
          <a key={p.label} href={p.href} target="_blank" rel="noreferrer" className="hidden hover:text-snow sm:inline">
            {p.label}
          </a>
        ))}
        <Link href={paths.home} onClick={go("home")} aria-current={current === "home" ? "page" : undefined} className={tone("home")}>
          home
        </Link>
        <Link href={paths.stack} onClick={go("stack")} aria-current={current === "stack" ? "page" : undefined} className={tone("stack")}>
          the stack
        </Link>
        <button onClick={onResume} className="text-snow hover:text-blue">
          résumé
        </button>
      </nav>
    </header>
  );
}
