import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

/** Pill button: label plus a round arrow that turns on hover. `green` is the one main action on a screen. */
export function ArrowLink({ href, children, tone = "dark", className }: { href: string; children: React.ReactNode; tone?: "green" | "dark" | "light" | "outline"; className?: string }) {
  return (
    <Link href={href} className={cn("arrow-btn", `arrow-btn--${tone}`, className)}>
      <span className="arrow-btn__label">{children}</span>
      <span className="arrow-btn__ico" aria-hidden><ArrowUpRight className="size-4" /></span>
    </Link>
  );
}

/** Section title: a short ink rule, small label, huge headline, optional action on the right. */
export function BigTitle({ kicker, title, text, action, className }: { kicker?: string; title: React.ReactNode; text?: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-6 border-t-2 border-ink pt-6 sm:mb-12", className)}>
      <div className="max-w-3xl">
        {kicker && <p className="kicker mb-4">{kicker}</p>}
        <h2 className="text-4xl leading-[1.02] font-extrabold sm:text-6xl">{title}</h2>
        {text && <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-500">{text}</p>}
      </div>
      {action}
    </div>
  );
}

/** Row of tall cards; the hovered or focused one widens and shows its text. All open on phones. */
export function ExpandCards({ items }: { items: { title: string; text: string; href: string; cta: string; icon: React.ComponentType<{ className?: string }>; tone: string }[] }) {
  return (
    <ul className="xcards">
      {items.map(({ title, text, href, cta, icon: Icon, tone }) => (
        <li key={title} className="xcard">
          <Link href={href} className={cn("relative flex h-full min-h-[inherit] flex-col justify-between overflow-hidden rounded-[1.75rem] p-6 sm:p-7", tone)}>
            <Icon aria-hidden className="pointer-events-none absolute -right-8 -bottom-8 size-48 opacity-[0.12]" />
            <span className="grid size-12 place-items-center rounded-full bg-white/20"><Icon className="size-5" /></span>
            <span className="relative">
              <span className="xcard__v font-display text-2xl font-extrabold">{title}</span>
              <span className="xcard__open">
                <span className="block font-display text-4xl leading-none font-extrabold tracking-tight sm:text-5xl">{title}</span>
                <span className="mt-3 block max-w-sm text-base leading-relaxed opacity-90">{text}</span>
                <span className="mt-5 inline-flex rounded-full bg-white px-4 py-2.5 text-sm font-bold text-ink">{cta}</span>
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Questions, one open at a time. */
export function Faq({ items }: { items: [string, string][] }) {
  return (
    <div className="space-y-3">
      {items.map(([q, a], i) => (
        <details key={q} name="faq" open={i === 0} className="group rounded-[1.75rem] bg-ink px-6 text-white sm:px-8">
          <summary className="flex items-center gap-5 py-5 sm:py-6">
            <span className="flex-1 font-display text-lg leading-snug font-bold sm:text-xl">{q}</span>
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-white/10 transition group-open:rotate-45 group-open:bg-gold-400 group-open:text-ink"><Plus className="size-4" /></span>
          </summary>
          <p className="max-w-2xl pb-7 leading-relaxed text-white/75">{a}</p>
        </details>
      ))}
    </div>
  );
}

/** The logo's U, hung from the top edge, with its gold dot. Decorative. */
export function HangingU({ className, dot = true, children }: { className?: string; dot?: boolean; children?: React.ReactNode }) {
  return (
    <div aria-hidden className={cn("pointer-events-none absolute top-0", className)}>
      <div className="u-shape relative size-full bg-brand-600">{children}</div>
      {dot && <span className="absolute bottom-[2%] left-[-9%] aspect-square w-[17%] rounded-full bg-gold-400" />}
    </div>
  );
}
