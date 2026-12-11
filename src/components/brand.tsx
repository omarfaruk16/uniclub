"use client";

import { createContext, useContext } from "react";
import { cn } from "@/lib/utils";
import { categoryIcon, paletteFor } from "@/lib/palette";

/** Admin-managed graphics that client and server components both render. */
type Media = { logo: string; defaultClubCover: string; defaultEventBanner: string };
const MediaContext = createContext<Media>({ logo: "", defaultClubCover: "", defaultEventBanner: "" });

export function MediaProvider({ value, children }: { value: Media; children: React.ReactNode }) {
  return <MediaContext.Provider value={value}>{children}</MediaContext.Provider>;
}

export const useMedia = () => useContext(MediaContext);

/** Cover/banner image with a generated branded fallback when no image was uploaded. */
export function Cover({
  src: own,
  seed,
  category,
  kind = "event",
  className,
  children,
  iconSize = "size-16",
}: {
  src?: string | null;
  seed: string;
  category?: string;
  /** Which admin-set default image to fall back to. */
  kind?: "club" | "event";
  className?: string;
  children?: React.ReactNode;
  iconSize?: string;
}) {
  const media = useMedia();
  const src = own || (kind === "club" ? media.defaultClubCover : media.defaultEventBanner) || null;
  const [a] = paletteFor(seed);
  const Icon = categoryIcon(category ?? "");
  return (
    <div className={cn("relative overflow-hidden", className)} style={src ? undefined : { background: a }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
      ) : (
        <>
          <span aria-hidden className="u-shape absolute -top-px right-[9%] h-[86%] w-[42%] max-w-44 bg-white/10" />
          <span aria-hidden className="absolute right-[calc(9%+min(42%,11rem))] bottom-[16%] size-4 rounded-full bg-gold-400" />
          <Icon className={cn("absolute top-[38%] right-[calc(9%+min(21%,5.5rem))] translate-x-1/2 -translate-y-1/2 text-white", iconSize)} strokeWidth={1.5} />
        </>
      )}
      {children}
    </div>
  );
}

export function Logo({ name = "UniQue", light = false, compact = false }: { name?: string; light?: boolean; compact?: boolean }) {
  const { logo } = useMedia();
  return (
    <span className="inline-flex items-center gap-2.5">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt="" className="size-9 shrink-0 rounded-xl object-contain" />
      ) : (
      <span className="relative flex size-9 items-center justify-center rounded-xl bg-brand-600 ring-1 ring-white/15">
        <svg viewBox="0 0 32 32" className="size-[22px]" aria-hidden>
          <path d="M9 7v9.5a7 7 0 0 0 14 0V7" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
          <circle cx="23" cy="25.5" r="3" fill="#F5B942" />
        </svg>
      </span>
      )}
      {!compact && (
        <span className={cn("font-display text-[1.45rem] font-extrabold tracking-tight", light ? "text-white" : "text-ink")}>
          {name}
        </span>
      )}
    </span>
  );
}

