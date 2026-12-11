import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, CheckCircle2, ChevronLeft, Mail, Megaphone, Users, CalendarCheck, Award } from "lucide-react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { flag, getSettings } from "@/lib/settings";
import { ACTIVE_REGS, participation } from "@/lib/queries";
import { AnnouncementCard, EventCard } from "@/components/cards";
import { JoinClubButton } from "@/components/participation";
import { Avatar, ClubLogo } from "@/components/visuals";
import { HangingU } from "@/components/blocks";
import { Badge, EmptyState, StatusBadge } from "@/components/ui";
import { formatDate } from "@/lib/utils";

type P = { params: Promise<{ id: string }> };

async function load(slug: string) {
  return db.club.findUnique({
    where: { slug },
    include: {
      rep: { select: { name: true, email: true, avatar: true, department: true } },
      _count: { select: { memberships: { where: { status: "APPROVED" } }, events: { where: { status: "PUBLISHED" } } } },
    },
  });
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const club = await load((await params).id);
  return club ? { title: club.name, description: club.shortDescription } : { title: "Club not found" };
}

export default async function ClubDetailsPage({ params }: P) {
  const { id } = await params;
  const [club, user, settings] = await Promise.all([load(id), getCurrentUser(), getSettings()]);
  if (!club) notFound();
  const isRep = !!user && club.repId === user.id;
  if (club.status !== "APPROVED" && !(user?.role === "ADMIN" || isRep)) notFound();

  const now = new Date();
  const [upcoming, past, announcements, members, mine] = await Promise.all([
    db.event.findMany({
      where: { clubId: club.id, status: "PUBLISHED", startAt: { gte: now } },
      orderBy: { startAt: "asc" },
      include: { club: { select: { name: true, slug: true } }, _count: { select: ACTIVE_REGS } },
    }),
    db.event.findMany({ where: { clubId: club.id, status: "PUBLISHED", startAt: { lt: now } }, orderBy: { startAt: "desc" }, take: 4 }),
    db.announcement.findMany({ where: { clubId: club.id }, orderBy: { createdAt: "desc" }, take: 3, include: { club: { select: { name: true, slug: true } } } }),
    db.membership.findMany({ where: { clubId: club.id, status: "APPROVED" }, take: 8, orderBy: { createdAt: "asc" }, include: { user: { select: { name: true, avatar: true } } } }),
    participation(user?.id),
  ]);
  const objectives = club.objectives.split("\n").map((o) => o.trim()).filter(Boolean);
  const viewer = user ? { role: user.role } : null;

  return (
    <>
      <section className="relative overflow-hidden bg-ink text-white">
        {club.cover ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={club.cover} alt="" className="absolute inset-0 size-full object-cover" /><div className="absolute inset-0 bg-ink/75" />
          </>
        ) : (
          <HangingU className="right-[8%] hidden h-[74%] w-60 lg:block xl:w-72" />
        )}
        <div className="container-page relative pt-32 pb-12 sm:pt-40 sm:pb-16">
          <Link href="/clubs" className="inline-flex items-center gap-1 text-sm font-semibold text-white/80 underline-offset-4 hover:text-white hover:underline"><ChevronLeft className="size-4" /> All clubs</Link>
          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:gap-8">
            <ClubLogo name={club.name} src={club.logo} category={club.category} size={128} className="ring-4 ring-white" />
            <div className="min-w-0 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-gold-400 text-ink">{club.category}</Badge>
                {club.status !== "APPROVED" && <StatusBadge status={club.status} />}
              </div>
              <h1 className="mt-4 text-5xl leading-[0.96] font-extrabold text-white sm:text-7xl">{club.name}</h1>
            </div>
          </div>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">{club.shortDescription}</p>
          {user?.role !== "ADMIN" && (
            <div className="mt-8 flex">
              <JoinClubButton
                clubId={club.id}
                clubName={club.name}
                status={mine.memberships.get(club.id)}
                viewer={viewer}
                isRep={isRep}
                approvalRequired={flag(settings.membershipApproval)}
                nextPath={`/clubs/${club.slug}`}
              />
            </div>
          )}
        </div>
      </section>

      <div className="container-page">
        <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_360px]">
          <div className="space-y-16">
            <section>
              <h2 className="mb-5 text-3xl font-extrabold sm:text-4xl">About the club</h2>
              <p className="text-lg leading-relaxed whitespace-pre-line">{club.description}</p>
            </section>

            {objectives.length > 0 && (
              <section>
                <h2 className="mb-6 text-3xl font-extrabold sm:text-4xl">Our objectives</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {objectives.map((o) => (
                    <li key={o} className="flex gap-3.5 rounded-[1.75rem] border border-line bg-white p-5">
                      <CheckCircle2 className="size-5 shrink-0 text-brand-600" /> {o}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section>
              <h2 className="mb-6 text-3xl font-extrabold sm:text-4xl">Upcoming events</h2>
              {upcoming.length ? (
                <div className="grid gap-6 sm:grid-cols-2">
                  {upcoming.map((e) => (
                    <EventCard key={e.id} event={e} registered={mine.registrations.has(e.id)} viewer={viewer} />
                  ))}
                </div>
              ) : (
                <EmptyState icon={CalendarDays} title="No upcoming events" description="This club hasn't scheduled anything yet. Join to be notified when it does." />
              )}
            </section>

            {announcements.length > 0 && (
              <section>
                <h2 className="mb-6 text-3xl font-extrabold sm:text-4xl">Club notices</h2>
                <div className="grid gap-4">
                  {announcements.map((a) => <AnnouncementCard key={a.id} a={a} compact />)}
                </div>
              </section>
            )}
          </div>

          <aside className="space-y-6">
            <div className="card grid grid-cols-3 divide-x divide-slate-100 py-4 text-center">
              {[
                [Users, club._count.memberships, "Members"],
                [CalendarCheck, club._count.events, "Events"],
                [Award, club.foundedYear ?? "—", "Founded"],
              ].map(([Icon, n, l]) => {
                const I = Icon as typeof Users;
                return (
                  <div key={l as string}>
                    <I className="mx-auto mb-1 size-5 text-brand-500" />
                    <p className="font-display text-3xl font-extrabold text-slate-900">{n as React.ReactNode}</p>
                    <p className="text-xs text-slate-500">{l as string}</p>
                  </div>
                );
              })}
            </div>

            <div className="card p-6">
              <h3 className="mb-4 text-xl font-extrabold">Club representative</h3>
              {club.rep ? (
                <div className="flex items-center gap-3">
                  <Avatar name={club.rep.name} src={club.rep.avatar} size={52} />
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{club.rep.name}</p>
                    <p className="text-sm text-slate-500">President{club.rep.department ? ` · ${club.rep.department}` : ""}</p>
                    <a href={`mailto:${club.rep.email}`} className="mt-1 inline-flex items-center gap-1 text-sm text-brand-600 hover:underline">
                      <Mail className="size-3.5" /> {club.rep.email}
                    </a>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">No representative assigned yet.</p>
              )}
              {club.email && (
                <a href={`mailto:${club.email}`} className="btn btn-outline mt-5 w-full">
                  <Mail className="size-4" /> Contact the club
                </a>
              )}
            </div>

            {members.length > 0 && (
              <div className="card p-6">
                <h3 className="mb-4 text-xl font-extrabold">Members</h3>
                <div className="flex -space-x-2">
                  {members.map((m) => <Avatar key={m.id} name={m.user.name} src={m.user.avatar} size={38} />)}
                  {club._count.memberships > members.length && (
                    <span className="flex size-[38px] items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700 ring-2 ring-white">
                      +{club._count.memberships - members.length}
                    </span>
                  )}
                </div>
              </div>
            )}

            {past.length > 0 && (
              <div className="card p-6">
                <h3 className="mb-4 text-xl font-extrabold">Past events</h3>
                <ul className="space-y-3">
                  {past.map((e) => (
                    <li key={e.id}>
                      <Link href={`/events/${e.id}`} className="block text-sm font-medium text-slate-800 hover:text-brand-700">{e.title}</Link>
                      <p className="text-xs text-slate-500">{formatDate(e.startAt)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {!user && (
              <div className="rounded-[1.75rem] bg-gold-400 p-6 text-ink">
                <Megaphone className="mb-2 size-5" />
                <Link href={`/login?next=/clubs/${club.slug}`} className="font-semibold underline">Sign in</Link> to join {club.name} and get notified about its events.
              </div>
            )}
          </aside>
        </div>
      </div>
    </>
  );
}
