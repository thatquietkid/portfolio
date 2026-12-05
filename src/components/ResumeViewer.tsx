"use client";

import { useEffect } from "react";
import { site } from "@/content/site";
import { TerminalWindow } from "./TerminalWindow";

/**
 * Reads the résumé PDF right on the page, in a terminal-styled pop-up.
 * Phones often can't render PDFs inside a page, so small screens get
 * open / download buttons instead of the embedded viewer.
 */
export function ResumeViewer({ open, onClose }: { open: boolean; onClose: () => void }) {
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

          {/* embedded viewer: tablets and up */}
          <iframe
            src={`${site.resumeUrl}#view=FitH&toolbar=0&navpanes=0`}
            title={`${site.name} résumé`}
            className="hidden min-h-0 w-full flex-1 border border-edge bg-white sm:block"
          />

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
