import Link from "next/link";
import { ArrowUpRight, Inbox } from "lucide-react";
import { cn } from "@/lib/utils";
import { FieldError } from "./action-form";

export function PageHeader({
  title,
  description,
  actions,
  className,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-7 flex flex-col gap-4 border-b-2 border-ink pb-6 sm:mb-8 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="min-w-0">
        <h1 className="text-4xl leading-[1.02] font-extrabold sm:text-5xl">{title}</h1>
        {description && <p className="mt-2.5 max-w-2xl text-slate-500 sm:text-lg">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function SectionHeading({
  title,
  eyebrow,
  description,
  href,
  linkLabel = "View all",
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-t-2 border-ink pt-5">
      <div className="min-w-0">
        {eyebrow && <p className="kicker mb-2">{eyebrow}</p>}
        <h2 className="text-3xl leading-[1.05] font-extrabold sm:text-4xl">{title}</h2>
        {description && <p className="mt-2 text-slate-500">{description}</p>}
      </div>
      {href && (
        <Link href={href} className="btn btn-outline">{linkLabel} <ArrowUpRight className="size-4" /></Link>
      )}
    </div>
  );
}

const TONES = {
  brand: "bg-brand-600 text-white",
  gold: "bg-gold-400 text-ink",
  blue: "bg-[#1f5f78] text-white",
  rose: "bg-red-700 text-white",
  violet: "bg-[#5b4b9a] text-white",
  slate: "bg-ink/10 text-ink",
} as const;

/** Compact metric tile used on section pages. */
export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "brand",
  hint,
}: {
  label: string;
  value: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  tone?: keyof typeof TONES;
  hint?: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 font-semibold text-slate-600">{label}</p>
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full max-sm:hidden", TONES[tone])}><Icon className="size-[18px]" /></span>
      </div>
      <p className="mt-auto pt-4 font-display text-4xl leading-none font-extrabold tracking-tight text-slate-900 sm:text-5xl">{value}</p>
      {hint && <p className="mt-2 truncate text-sm text-slate-500">{hint}</p>}
    </div>
  );
}

/**
 * Large overview card (title, subtitle, big number, footer link).
 * `featured` renders the green highlight version used for the most important metric.
 */
export function MetricCard({
  title,
  subtitle,
  value,
  icon: Icon,
  chip,
  href,
  linkLabel = "See details",
  featured = false,
  className,
}: {
  title: string;
  subtitle?: string;
  value: React.ReactNode;
  icon: React.ComponentType<{ className?: string }>;
  chip?: React.ReactNode;
  href?: string;
  linkLabel?: string;
  featured?: boolean;
  className?: string;
}) {
  const body = (
    <>
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={cn("font-bold", featured ? "text-white" : "text-slate-900")}>{title}</p>
          {subtitle && <p className={cn("mt-0.5 text-sm", featured ? "text-white/70" : "text-slate-500 max-sm:hidden")}>{subtitle}</p>}
        </div>
        <span className={cn("size-11 shrink-0 items-center justify-center rounded-full", featured ? "flex bg-gold-400 text-ink" : "hidden bg-brand-50 text-brand-700 sm:flex")}>
          <Icon className="size-5" />
        </span>
      </div>
      <p className={cn("relative mt-8 font-display leading-none font-extrabold tracking-tight", featured ? "text-6xl text-white sm:text-7xl" : "text-5xl text-slate-900 sm:text-6xl")}>{value}</p>
      <div className="relative mt-auto flex flex-wrap items-center justify-between gap-2 pt-5">
        {chip ? <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold", featured ? "bg-white/15 text-white" : "bg-brand-50 text-brand-700")}>{chip}</span> : <span />}
        {href && <span className={cn("inline-flex items-center gap-1.5 text-sm font-bold", featured ? "text-white" : "text-slate-700")}><span className="max-sm:sr-only">{linkLabel}</span> <ArrowUpRight className="size-4 transition duration-300 group-hover:rotate-45" /></span>}
      </div>
    </>
  );
  const cls = cn(
    "group relative flex min-h-48 flex-col overflow-hidden rounded-[1.75rem] p-5 sm:min-h-56 sm:p-6",
    featured ? "bg-ink text-white" : "border border-line bg-white",
    href && !featured && "transition duration-300 hover:border-ink/40",
    featured && "col-span-2 md:col-span-1",
    className,
  );
  const deco = featured ? <span aria-hidden className="u-shape pointer-events-none absolute top-0 right-1 h-24 w-19 bg-brand-600 sm:right-2 sm:h-25" /> : null;
  return href ? (
    <Link href={href} className={cls}>{deco}{body}</Link>
  ) : (
    <div className={cls}>{deco}{body}</div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon: Icon = Inbox,
  className,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ComponentType<{ className?: string }>;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-slate-300 bg-white/60 px-6 py-14 text-center", className)}>
      <div className="mb-3 flex size-14 items-center justify-center rounded-full bg-ink/5 text-slate-600">
        <Icon className="size-5" />
      </div>
      <p className="font-display text-xl font-extrabold text-slate-900">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

const BADGE: Record<string, string> = {
  green: "bg-brand-50 text-brand-700",
  gold: "bg-gold-50 text-gold-700",
  red: "bg-red-50 text-red-700",
  slate: "bg-slate-100 text-slate-600",
  blue: "bg-sky-50 text-sky-700",
  violet: "bg-violet-50 text-violet-700",
};
const DOT: Record<string, string> = {
  green: "bg-brand-500",
  gold: "bg-gold-500",
  red: "bg-red-500",
  slate: "bg-slate-400",
  blue: "bg-sky-500",
  violet: "bg-violet-500",
};

const STATUS_TONE: Record<string, [string, string]> = {
  APPROVED: ["green", "Approved"],
  ACTIVE: ["green", "Active"],
  PUBLISHED: ["green", "Published"],
  REGISTERED: ["green", "Registered"],
  ATTENDED: ["green", "Attended"],
  UPCOMING: ["blue", "Upcoming"],
  ONGOING: ["gold", "Happening now"],
  COMPLETED: ["slate", "Completed"],
  PENDING: ["gold", "Pending"],
  DRAFT: ["slate", "Draft"],
  REJECTED: ["red", "Rejected"],
  SUSPENDED: ["red", "Suspended"],
  CANCELLED: ["red", "Cancelled"],
  ABSENT: ["red", "Absent"],
  STUDENT: ["blue", "Student"],
  REP: ["violet", "Club Rep"],
  ADMIN: ["gold", "Admin"],
};

export function Badge({ children, tone = "slate", className, dot = false }: { children: React.ReactNode; tone?: keyof typeof BADGE | string; className?: string; dot?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap", className?.includes("bg-") ? undefined : BADGE[tone] ?? BADGE.slate, className)}>
      {dot && <span className={cn("size-1.5 rounded-full", DOT[tone] ?? DOT.slate)} />}
      {children}
    </span>
  );
}

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const [tone, text] = STATUS_TONE[status] ?? ["slate", status];
  return <Badge tone={tone} dot>{label ?? text}</Badge>;
}

export function Field({
  label,
  name,
  hint,
  children,
  className,
  required,
}: {
  label: string;
  name: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
  required?: boolean;
}) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      {children}
      {hint && <p className="hint">{hint}</p>}
      <FieldError name={name} />
    </div>
  );
}

export function Card({
  title,
  subtitle,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("card", className)}>
      {title && (
        <div className="flex items-start justify-between gap-3 px-5 pt-5 sm:px-7 sm:pt-7">
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold sm:text-2xl">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </div>
      )}
      <div className={cn("p-5 sm:p-7", bodyClassName)}>{children}</div>
    </section>
  );
}

/** Small pill link used in card headers ("View all ↗"). */
export function CardLink({ href, children = "View all" }: { href: string; children?: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 rounded-full border border-line px-3.5 py-2 text-xs font-bold text-slate-800 transition hover:border-ink">
      {children} <ArrowUpRight className="size-3.5" />
    </Link>
  );
}
