import { CalendarDays } from "lucide-react";
import { formatDate } from "@/lib/utils";

/** Page intro used by the three overview dashboards: title + summary on the left, actions on the right. */
export function OverviewHeader({ title, text, children }: { title: string; text: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5 border-b-2 border-ink pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-4xl leading-[1.02] font-extrabold sm:text-5xl">{title}</h1>
        <p className="mt-2.5 max-w-2xl text-slate-500 sm:text-lg">{text}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-white px-4 text-sm font-semibold text-slate-800 max-sm:hidden">
          <CalendarDays className="size-4 text-slate-500" /> {formatDate(new Date())}
        </span>
        {children}
      </div>
    </div>
  );
}

/** Big headline number for chart cards. */
export function ChartTotal({ label, value, note }: { label: string; value: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="mb-5">
      <p className="text-sm text-slate-500">{label}</p>
      <div className="mt-1 flex flex-wrap items-baseline gap-2">
        <p className="font-display text-4xl leading-none font-extrabold tracking-tight text-slate-900 sm:text-5xl">{value}</p>
        {note && <span className="text-xs font-medium text-slate-500">{note}</span>}
      </div>
    </div>
  );
}

/** Date tile (month over day) used in event lists. */
export function DateTile({ month, day }: { month: string; day: string }) {
  return (
    <span className="flex size-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-brand-50 leading-none">
      <span className="text-xs font-bold text-brand-700">{month}</span>
      <span className="mt-0.5 font-display text-2xl font-extrabold text-slate-900">{day}</span>
    </span>
  );
}
