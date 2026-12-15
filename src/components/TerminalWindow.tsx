import type { ReactNode } from "react";

/** Shared terminal chrome: title bar with dots, a close button, scrollable body. */
export function TerminalWindow({
  title,
  onClose,
  children,
  className = "",
  bodyRef,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  bodyRef?: React.Ref<HTMLDivElement>;
}) {
  return (
    <div className={`flex flex-col border border-edge bg-[#0a0a0a]/95 shadow-[0_0_0_1px_rgb(61_123_255/0.08),0_30px_80px_-20px_rgb(61_123_255/0.25)] ${className}`}>
      <div className="flex items-center justify-between border-b border-edge px-4 py-2.5 text-xs text-dim">
        <span className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-edge" />
          <span className="size-2.5 rounded-full bg-edge" />
          <span className="size-2.5 rounded-full bg-blue" />
          <span className="ml-2">{title}</span>
        </span>
        <button onClick={onClose} className="px-1 hover:text-snow" aria-label="Close terminal">
          esc ✕
        </button>
      </div>
      <div ref={bodyRef} className="min-h-0 flex-1 overflow-y-auto p-4 text-[0.8125rem] leading-relaxed sm:p-5">
        {children}
      </div>
    </div>
  );
}
