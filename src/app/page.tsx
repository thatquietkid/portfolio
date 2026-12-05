import { CodeField } from "@/components/CodeField";
import { RewriteHeadline } from "@/components/RewriteHeadline";
import { RotatingSkill } from "@/components/RotatingSkill";
import { offer, site } from "@/content/site";

const links = [
  { label: "github", href: site.github },
  { label: "linkedin", href: site.linkedin },
  { label: "huggingface", href: site.huggingface },
];

export default function Home() {
  const mail = `mailto:${site.email}?subject=${encodeURIComponent("I have a problem to solve")}`;

  return (
    <>
      <CodeField />
      {/* scrim keeps text readable over the moving field */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(ellipse_70%_70%_at_25%_50%,rgb(5_5_5/0.9)_0%,rgb(5_5_5/0.55)_55%,rgb(5_5_5/0.05)_100%)]"
      />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-7xl flex-col px-6 sm:px-10 lg:h-dvh lg:overflow-hidden">
        {/* top bar */}
        <header className="flex items-center justify-between py-6 text-xs">
          <span className="font-semibold tracking-tight">
            {site.shortName}
            <span className="text-blue">.</span>chauhan
          </span>
          <nav aria-label="Profiles" className="flex items-center gap-5 text-dim">
            {links.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="hidden hover:text-snow sm:inline">
                {l.label}
              </a>
            ))}
            <a href={site.resumeUrl} download className="text-snow hover:text-blue">
              résumé ↓
            </a>
          </nav>
        </header>

        {/* hero */}
        <main className="grid flex-1 items-center gap-12 py-8 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <section>
            <p className="text-xs text-dim sm:text-sm">
              <span className="text-blue">&gt;</span> {site.rolePrefix}{" "}
              <RotatingSkill skills={site.skills} />
              <span className="caret ml-1 inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-blue" />
            </p>
            <RewriteHeadline className="mt-6 font-display text-6xl leading-[0.95] tracking-tight sm:text-7xl xl:text-8xl" />
            <p className="mt-6 max-w-lg text-sm leading-relaxed text-dim sm:text-base">
              {site.subline}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3 text-sm">
              <a
                href={mail}
                className="bg-blue px-5 py-3 font-semibold text-void transition-colors hover:bg-snow"
              >
                tell me your problem →
              </a>
              <a
                href={site.resumeUrl}
                download
                className="border border-edge px-5 py-3 transition-colors hover:border-snow"
              >
                download résumé
              </a>
            </div>
          </section>

          <section aria-labelledby="offer" className="-mx-4 bg-void/70 p-4 backdrop-blur-[2px] sm:-mx-6 sm:p-6">
            <h2 id="offer" className="text-xs uppercase tracking-[0.2em] text-dim">
              <span className="text-blue">{"//"}</span> what I bring to the table
            </h2>
            <ol className="mt-5 border-t border-edge">
              {offer.map((o, i) => (
                <li key={o.what} className="grid grid-cols-[2.25rem_1fr] gap-x-2 border-b border-edge py-4">
                  <span className="text-xs text-blue">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <p className="text-sm leading-snug text-snow">{o.what}</p>
                    <p className="mt-1.5 text-xs text-dim">
                      <span className="font-semibold text-blue">{o.proof}</span>
                      <span className="mx-2 text-edge">|</span>
                      {o.where}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </main>

        {/* bottom bar */}
        <footer className="flex flex-wrap items-center justify-between gap-3 py-6 text-xs text-dim">
          <span className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-blue" aria-hidden />
            open to AI engineering roles &amp; freelance work
          </span>
          <a href={`mailto:${site.email}`} className="hover:text-snow">
            {site.email}
          </a>
        </footer>
      </div>
    </>
  );
}
