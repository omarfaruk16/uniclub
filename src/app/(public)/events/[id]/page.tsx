import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlarmClock, CalendarDays, ChevronLeft, Clock, Lock, MapPin, Ticket, Users } from "lucide-react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { ACTIVE_REGS, registrationState } from "@/lib/queries";
import { EventRegisterButton } from "@/components/participation";
import { Avatar, ClubLogo } from "@/components/visuals";
import { Badge, StatusBadge } from "@/components/ui";
import { eventPhase, formatDate, formatDateTime, formatDay, formatMonth, formatTime } from "@/lib/utils";

type P = { params: Promise<{ id: string }> };

const load = (id: string) =>
  db.event.findUnique({
    where: { id },
    include: {
      club: { include: { rep: { select: { name: true, email: true, avatar: true } } } },
      _count: { select: ACTIVE_REGS },
    },
  });

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const e = await load((await params).id);
  return e ? { title: e.title, description: e.description.slice(0, 160) } : { title: "Event not found" };
}

export default async function EventDetailsPage({ params }: P) {
  const { id } = await params;
  const [event, user] = await Promise.all([load(id), getCurrentUser()]);
  if (!event) notFound();
  const isOwner = !!user && event.club.repId === user.id;
  const publicOk = event.club.status === "APPROVED" && event.status !== "DRAFT";
  if (!publicOk && !(user?.role === "ADMIN" || isOwner)) notFound();

  const [reg, membership] = user
    ? await Promise.all([
        db.registration.findUnique({ where: { userId_eventId: { userId: user.id, eventId: event.id } } }),
        db.membership.findUnique({ where: { userId_clubId: { userId: user.id, clubId: event.clubId } } }),
      ])
    : [null, null];

  const state = registrationState(event, event._count.registrations);
  const phase = eventPhase(event);
  const registered = reg?.status === "REGISTERED";
  const seatsLeft = event.capacity ? Math.max(0, event.capacity - event._count.registrations) : null;
  const fill = event.capacity ? Math.min(100, (event._count.registrations / event.capacity) * 100) : 0;

  const facts = [
    { icon: CalendarDays, label: "Date", value: formatDate(event.startAt) },
    { icon: Clock, label: "Time", value: `${formatTime(event.startAt)} – ${formatTime(event.endAt)}` },
    { icon: MapPin, label: "Venue", value: event.venue },
    { icon: AlarmClock, label: "Registration deadline", value: formatDateTime(event.registrationDeadline) },
  ];

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        {event.image ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={event.image} alt="" className="absolute inset-0 size-full object-cover" /><div className="absolute inset-0 bg-ink/75" />
          </>
        ) : null}
        <div className="pointer-events-none absolute top-0 right-[8%] hidden h-[80%] w-60 lg:block xl:w-72" aria-hidden>
          <div className="u-shape flex size-full flex-col items-center justify-end bg-brand-600 pb-16">
            <span className="font-display text-9xl leading-none font-extrabold">{formatDay(event.startAt)}</span>
            <span className="mt-2 text-2xl font-bold">{formatMonth(event.startAt)}</span>
          </div>
          <span className="absolute bottom-[4%] -left-[8%] size-14 rounded-full bg-gold-400" />
        </div>
        <div className="container-page relative pt-32 pb-14 sm:pt-40 sm:pb-20">
          <Link href="/events" className="inline-flex items-center gap-1 text-sm font-semibold text-white/80 underline-offset-4 hover:text-white hover:underline"><ChevronLeft className="size-4" /> All events</Link>
          <div className="mt-8 mb-5 flex flex-wrap gap-2">
            <Badge className="bg-gold-400 text-ink">{event.category}</Badge>
            <StatusBadge status={phase} />
            {event.membersOnly && <Badge className="bg-white text-ink"><Lock className="size-3" /> Members only</Badge>}
          </div>
          <h1 className="max-w-3xl text-5xl leading-[0.96] font-extrabold text-white sm:text-7xl">{event.title}</h1>
          <p className="mt-6 text-lg text-white/85">Organised by <Link href={`/clubs/${event.club.slug}`} className="font-bold text-white underline underline-offset-4">{event.club.name}</Link></p>
        </div>
      </section>

      <div className="container-page mt-16 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div className="space-y-14">
          <section className="grid gap-4 sm:grid-cols-2">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-4 rounded-[1.75rem] border border-line bg-white p-5">
                <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700"><Icon className="size-5" /></div>
                <div>
                  <p className="text-sm text-slate-500">{label}</p>
                  <p className="font-display text-lg leading-snug font-bold text-slate-900">{value}</p>
                </div>
              </div>
            ))}
          </section>
          <section>
            <h2 className="mb-5 text-3xl font-extrabold sm:text-4xl">About this event</h2>
            <p className="text-lg leading-relaxed whitespace-pre-line">{event.description}</p>
          </section>
          <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
            <ClubLogo name={event.club.name} src={event.club.logo} category={event.club.category} size={56} />
            <div className="flex-1">
              <p className="text-sm text-slate-500">Organiser</p>
              <p className="font-display font-semibold text-slate-900">{event.club.name}</p>
              {event.club.rep && (
                <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                  <Avatar name={event.club.rep.name} src={event.club.rep.avatar} size={22} /> {event.club.rep.name} ·{" "}
                  <a className="text-brand-600 hover:underline" href={`mailto:${event.club.rep.email}`}>{event.club.rep.email}</a>
                </p>
              )}
            </div>
            <Link href={`/clubs/${event.club.slug}`} className="btn btn-outline">View club</Link>
          </section>
        </div>

        <aside>
          <div className="card sticky top-28 p-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex size-12 items-center justify-center rounded-full bg-gold-400 text-ink"><Ticket className="size-5" /></div>
              <div>
                <p className="font-display text-xl font-extrabold text-slate-900">Free registration</p>
                <p className="text-sm text-slate-500">Closes {formatDateTime(event.registrationDeadline)}</p>
              </div>
            </div>
            <div className="mb-5">
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="inline-flex items-center gap-1.5 text-slate-600"><Users className="size-4" /> {event._count.registrations} registered</span>
                {seatsLeft !== null && <span className="font-semibold text-slate-900">{seatsLeft} of {event.capacity} left</span>}
              </div>
              {event.capacity && (
                <div className="h-2 overflow-hidden rounded-full bg-brand-50">
                  <div className={`h-full rounded-full ${fill > 85 ? "bg-gold-400" : "bg-brand-500"}`} style={{ width: `${fill}%` }} />
                </div>
              )}
            </div>
            <EventRegisterButton
              eventId={event.id}
              state={state}
              registered={registered}
              viewer={user ? { role: user.role } : null}
              size="lg"
              allowCancel
              membersOnlyBlocked={event.membersOnly && membership?.status !== "APPROVED"}
            />
            {event.membersOnly && membership?.status !== "APPROVED" && state === "open" && user?.role !== "ADMIN" && (
              <p className="mt-3 text-center text-xs text-slate-500">
                This event is for members. <Link href={`/clubs/${event.club.slug}`} className="font-semibold text-brand-600 hover:underline">Join {event.club.name}</Link> first.
              </p>
            )}
            {registered && reg && (
              <p className="mt-3 text-center text-xs text-slate-500">You registered on {formatDate(reg.createdAt)}.</p>
            )}
            {isOwner && (
              <Link href={`/club/events/${event.id}/edit`} className="btn btn-outline mt-3 w-full">Edit this event</Link>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}
