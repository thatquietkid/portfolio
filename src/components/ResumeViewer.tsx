"use client";

import { useEffect } from "react";
import resume from "@/content/resume.json";
import { site } from "@/content/site";
import { TerminalWindow } from "./TerminalWindow";

/**
 * Shows the résumé right on the page, in a terminal-styled pop-up.
 * The pages are images made by scripts/make-resume.mjs and fetched before
 * anyone clicks: starting the browser's PDF viewer took about a second.
 * Phones are too narrow to read a full page, so they get open / download buttons.
 */
export function ResumeViewer({ open, onClose }: { open: boolean; onClose: () => void }) {
  // fetch the pages once the site itself has finished loading
  useEffect(() => {
    if (!window.matchMedia("(min-width: 40rem)").matches) return;
    const preload = () => resume.pages.forEach(({ src }) => (new Image().src = src));
    if (document.readyState === "complete") return preload();
    window.addEventListener("load", preload, { once: true });
    return () => window.removeEventListener("load", preload);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-void/70 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label={`${site.name} résumé`}
    >
      <TerminalWindow
        title="nitin@portfolio: ~/resume.pdf"
        onClose={onClose}
        className="intake-pop h-[92dvh] w-full max-w-4xl"
      >
        <div className="flex h-full flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <p className="text-dim">
              <span className="text-blue">❯</span> cat resume.pdf
            </p>
            <div className="flex items-center gap-4">
              <a href={site.resumeUrl} target="_blank" rel="noreferrer" className="text-dim hover:text-snow">
                open in new tab ↗
              </a>
              <a href={site.resumeUrl} download className="text-blue hover:text-snow">
                download ↓
              </a>
            </div>
          </div>

          {/* page images: tablets and up */}
          <div tabIndex={0} role="region" aria-label="résumé pages" className="hidden min-h-0 flex-1 overflow-y-auto border border-edge bg-white sm:block">
            {resume.pages.map((page, i) => (
              <div key={page.src} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                <img
                  src={page.src}
                  width={page.width}
                  height={page.height}
                  alt={`Résumé page ${i + 1} of ${resume.pages.length}. Open it in a new tab for selectable text.`}
                  className="block h-auto w-full"
                />
                {page.links.map((l) => (
                  <a
                    key={`${l.x} ${l.y}`}
                    href={l.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={l.href.replace(/^(https:\/\/|mailto:)/, "")}
                    className="absolute hover:bg-blue/15"
                    style={{ left: `${l.x * 100}%`, top: `${l.y * 100}%`, width: `${l.w * 100}%`, height: `${l.h * 100}%` }}
                  />
                ))}
              </div>
            ))}
          </div>

          {/* phones */}
          <div className="flex flex-1 flex-col items-start justify-center gap-4 sm:hidden">
            <p className="text-snow">phones don&apos;t show PDFs well inside a page.</p>
            <a
              href={site.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="bg-blue px-4 py-2 font-semibold text-void hover:bg-snow"
            >
              read the résumé ↗
            </a>
            <a href={site.resumeUrl} download className="text-dim hover:text-snow">
              or download it ↓
            </a>
          </div>
        </div>
      </TerminalWindow>
    </div>
  );
}
