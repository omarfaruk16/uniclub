import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, Pin, Users } from "lucide-react";
import { ClubLogo, Cover } from "./visuals";
import { Badge, StatusBadge } from "./ui";
import { EventRegisterButton } from "./participation";
import { registrationState } from "@/lib/queries";
import { formatDate, formatDay, formatMonth, formatTime, formatWeekday, timeAgo } from "@/lib/utils";

export function ClubCard({
  club,
  memberCount,
  membership,
}: {
  club: { slug: string; name: string; logo: string | null; cover: string | null; category: string; shortDescription: string };
  memberCount: number;
  membership?: string;
}) {
  return (
    <Link href={`/clubs/${club.slug}`} className="card card-hover group flex h-full flex-col overflow-hidden">
      <Cover kind="club" src={club.cover} seed={club.name} category={club.category} className="h-44" iconSize="size-12" />
      <div className="flex flex-1 flex-col px-6 pb-6">
        <div className="-mt-9 mb-5 flex items-end justify-between">
          <ClubLogo name={club.name} src={club.logo} category={club.category} size={72} className="ring-[5px] ring-white" />
          {membership === "APPROVED" && <StatusBadge status="APPROVED" label="Member" />}
          {membership === "PENDING" && <StatusBadge status="PENDING" />}
        </div>
        <p className="text-sm font-bold text-brand-600">{club.category}</p>
        <h3 className="mt-1 font-display text-2xl leading-[1.1] font-extrabold">{club.name}</h3>
        <p className="mt-2.5 line-clamp-2 flex-1 leading-relaxed text-slate-500">{club.shortDescription}</p>
        <div className="mt-6 flex items-center justify-between gap-2 border-t border-line pt-4">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600"><Users className="size-4" aria-hidden /> {memberCount} members</span>
          <span className="card-arrow" aria-hidden><ArrowUpRight className="size-4" /></span>
        </div>
      </div>
    </Link>
  );
}

type EventCardData = {
  id: string;
  title: string;
  category: string;
  image: string | null;
  venue: string;
  startAt: Date;
  endAt: Date;
  registrationDeadline: Date;
  capacity: number | null;
  status: string;
  membersOnly: boolean;
  club: { name: string; slug: string };
  _count: { registrations: number };
};

export function EventCard({ event, registered, viewer }: { event: EventCardData; registered: boolean; viewer: { role: string } | null }) {
  const state = registrationState(event, event._count.registrations);
  const seatsLeft = event.capacity ? Math.max(0, event.capacity - event._count.registrations) : null;
  return (
    <article className="card card-hover group flex h-full flex-col overflow-hidden">
      <Link href={`/events/${event.id}`} tabIndex={-1} aria-hidden className="block">
        <Cover src={event.image} seed={event.title} category={event.category} className="aspect-[16/9]" iconSize="size-12">
          <div className="absolute top-4 left-4 flex gap-1.5">
            <Badge className="bg-white text-ink">{event.category}</Badge>
            {event.membersOnly && <Badge className="bg-ink text-white">Members only</Badge>}
          </div>
        </Cover>
      </Link>
      <div className="flex flex-1 gap-5 p-6">
        <div className="shrink-0 text-center">
          <span className="block font-display text-5xl leading-none font-extrabold tracking-tight text-ink">{formatDay(event.startAt)}</span>
          <span className="mt-1.5 block text-sm font-bold text-brand-600">{formatMonth(event.startAt)}</span>
          <span className="block text-sm text-slate-500">{formatWeekday(event.startAt)}</span>
        </div>
        <div className="min-w-0 border-l border-line pl-5">
          <Link href={`/events/${event.id}`}><h3 className="line-clamp-3 font-display text-xl leading-tight font-extrabold decoration-2 underline-offset-4 group-hover:underline">{event.title}</h3></Link>
          <Link href={`/clubs/${event.club.slug}`} className="mt-1.5 inline-block text-sm font-semibold text-slate-600 underline-offset-4 hover:text-brand-600 hover:underline">{event.club.name}</Link>
          <ul className="mt-4 space-y-1.5 text-sm text-slate-600">
            <li className="flex items-center gap-2"><Clock className="size-4 shrink-0 text-brand-600" aria-hidden />{formatTime(event.startAt)} – {formatTime(event.endAt)}</li>
            <li className="flex items-center gap-2"><MapPin className="size-4 shrink-0 text-brand-600" aria-hidden /><span className="truncate">{event.venue}</span></li>
          </ul>
        </div>
      </div>
      <div className="ticket-tear flex items-center justify-between gap-3 px-6 py-5">
        <span className="text-sm font-semibold text-slate-600">
          {state === "open" && seatsLeft !== null ? `${seatsLeft} seats left` : `${event._count.registrations} registered`}
        </span>
        <EventRegisterButton eventId={event.id} state={state} registered={registered} viewer={viewer} />
      </div>
    </article>
  );
}

export function AnnouncementCard({
  a,
  compact = false,
}: {
  a: { id: string; title: string; body: string; category: string; pinned: boolean; createdAt: Date; club: { name: string; slug: string } | null };
  compact?: boolean;
}) {
  const tone = a.category === "Urgent" ? "red" : a.category === "Academic" ? "blue" : a.category === "Event" ? "gold" : a.category === "Club" ? "violet" : "green";
  return (
    <article className={`card flex gap-5 p-5 sm:gap-7 sm:p-7 ${a.pinned ? "border-gold-400" : ""}`}>
      <div className={`w-16 shrink-0 self-start rounded-2xl py-3 text-center sm:w-20 ${a.category === "Urgent" ? "bg-red-700 text-white" : a.pinned ? "bg-gold-400 text-ink" : a.club ? "bg-ink/5 text-ink" : "bg-brand-600 text-white"}`}>
        <span className="block font-display text-3xl leading-none font-extrabold sm:text-4xl">{formatDay(a.createdAt)}</span>
        <span className="mt-1 block text-sm font-bold">{formatMonth(a.createdAt)}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <Badge tone={tone}>{a.category}</Badge>
          {a.club ? (
            <Link href={`/clubs/${a.club.slug}`} className="text-sm font-semibold text-brand-600 underline-offset-4 hover:underline">{a.club.name}</Link>
          ) : (
            <span className="text-sm font-semibold text-slate-500">University notice</span>
          )}
          {a.pinned && <span className="inline-flex items-center gap-1 text-sm font-bold text-gold-700"><Pin className="size-3.5" aria-hidden /> Pinned</span>}
        </div>
        <h3 className="font-display text-xl leading-snug font-extrabold sm:text-2xl">{a.title}</h3>
        <p className={`mt-2 max-w-3xl leading-relaxed text-slate-600 ${compact ? "line-clamp-2" : "whitespace-pre-line"}`}>{a.body}</p>
        <p className="mt-3 text-sm text-slate-500" title={formatDate(a.createdAt)}>{timeAgo(a.createdAt)}</p>
      </div>
    </article>
  );
}
