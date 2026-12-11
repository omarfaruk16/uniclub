import { AdSlot } from "@/components/ad-slot";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Megaphone, Users, UserPlus, Search, Ticket } from "lucide-react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { flag, getSettings } from "@/lib/settings";
import { ACTIVE_REGS, PUBLIC_EVENT, participation } from "@/lib/queries";
import { ClubCard, EventCard } from "@/components/cards";
import { EmptyState } from "@/components/ui";
import { ArrowLink, BigTitle, ExpandCards, Faq, HangingU } from "@/components/blocks";
import { CountUp, TextRotator } from "@/components/motion";
import { formatDate, formatDay, formatMonth } from "@/lib/utils";
import { CampusScene } from "@/components/campus-scene";

export default async function HomePage() {
  const now = new Date();
  const [user, settings] = await Promise.all([getCurrentUser(), getSettings()]);
  const [featuredClubs, upcoming, announcements, clubCount, studentCount, eventCount, mine] = await Promise.all([
    db.club.findMany({
      where: { status: "APPROVED" },
      orderBy: [{ featured: "desc" }, { memberships: { _count: "desc" } }],
      take: 6,
      include: { _count: { select: { memberships: { where: { status: "APPROVED" } } } } },
    }),
    db.event.findMany({
      where: { ...PUBLIC_EVENT, startAt: { gte: now } },
      orderBy: { startAt: "asc" },
      take: 6,
      include: { club: { select: { name: true, slug: true } }, _count: { select: ACTIVE_REGS } },
    }),
    db.announcement.findMany({
      where: { OR: [{ clubId: null }, { club: { status: "APPROVED" } }] },
      orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
      take: 3,
      include: { club: { select: { name: true, slug: true } } },
    }),
    db.club.count({ where: { status: "APPROVED" } }),
    db.user.count({ where: { role: { in: ["STUDENT", "REP"] }, status: "ACTIVE" } }),
    db.event.count({ where: { ...PUBLIC_EVENT, startAt: { gte: now } } }),
    participation(user?.id),
  ]);
  const clubNames = await db.club.findMany({ where: { status: "APPROVED" }, select: { name: true }, take: 14, orderBy: { name: "asc" } });
  const nextEvent = upcoming[0];
  const viewer = user ? { role: user.role } : null;

  return (
    <>
      {/* Hero: one huge headline, and the logo's U hanging from the top with the campus inside it */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute top-0 right-[max(1.5rem,calc((100vw-80rem)/2+2rem))] hidden h-[44rem] w-[min(36vw,30rem)] lg:block" aria-hidden>
          <div className="u-shape relative size-full bg-mint">
            {settings.heroImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={settings.heroImage} alt="" className="absolute inset-0 size-full object-cover" />
            ) : (
              <CampusScene className="absolute inset-0 size-full overflow-visible" />
            )}
          </div>
          <span className="absolute bottom-[3%] -left-[12%] size-24 rounded-full bg-gold-400 xl:size-28" />
        </div>

        <div className="container-page relative pt-36 pb-16 sm:pt-48 lg:min-h-[50rem] lg:pb-24">
          <div className="lg:max-w-[38rem] xl:max-w-[44rem]">
            <p className="kicker">{settings.universityName}</p>
            <h1 className="mt-6 text-[clamp(2.9rem,13.5vw,4rem)] leading-[0.92] font-extrabold tracking-[-0.04em] sm:text-8xl xl:text-[6.6rem]">
              Every club.<br />Every <TextRotator className="text-brand-600" words={["event.", "workshop.", "hackathon.", "concert.", "debate.", "match."]} /><br />One campus.
            </h1>
            <p className="mt-8 max-w-lg text-lg leading-relaxed sm:text-xl">
              Discover student clubs, register for workshops, competitions and cultural nights, and never miss a notice from your university.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <ArrowLink href="/clubs" tone="green">Explore clubs</ArrowLink>
              <ArrowLink href="/events" tone="outline">Browse events</ArrowLink>
            </div>
          </div>

          {nextEvent && (
            <Link href={`/events/${nextEvent.id}`} className="group mt-14 flex max-w-md items-center gap-5 rounded-[1.75rem] bg-white p-5 pr-6 shadow-float lg:absolute lg:right-[min(30vw,24rem)] lg:bottom-28 lg:mt-0 lg:w-96">
              <span className="w-[4.5rem] shrink-0 rounded-2xl bg-brand-600 py-3 text-center text-white"><span className="block font-display text-4xl leading-none font-extrabold">{formatDay(nextEvent.startAt)}</span><span className="mt-1 block text-sm font-bold">{formatMonth(nextEvent.startAt)}</span></span>
              <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-500">Next on campus</span><span className="mt-0.5 line-clamp-2 block font-display text-xl leading-tight font-extrabold text-ink">{nextEvent.title}</span><span className="mt-1 block truncate text-sm text-slate-500">{nextEvent.club.name}</span></span>
              <span className="card-arrow" aria-hidden><ArrowUpRight className="size-4" /></span>
            </Link>
          )}
        </div>
      </section>

      {/* Phone: the campus scene sits under the headline instead of beside it */}
      <div aria-hidden className="container-page lg:hidden">
        <div className="relative h-64 overflow-hidden rounded-t-[1.75rem] rounded-b-full bg-mint sm:h-96">
          {settings.heroImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={settings.heroImage} alt="" className="absolute inset-0 size-full object-cover" />
          ) : (
            <CampusScene className="absolute inset-0 size-full overflow-visible" />
          )}
        </div>
      </div>

      {clubNames.length > 3 && (
        <div className="fade-x mt-16 overflow-hidden py-2 lg:mt-4" aria-hidden>
          <div className="marquee flex w-max gap-10 font-display text-3xl font-extrabold tracking-tight whitespace-nowrap text-ink/70 sm:text-4xl">
            {[...clubNames, ...clubNames].map((c, k) => <span key={k} className="flex items-center gap-10">{c.name}<span className="size-2.5 rounded-full bg-gold-400" /></span>)}
          </div>
        </div>
      )}

      <section className="container-page pt-20" aria-label="In numbers">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-10 min-[420px]:grid-cols-3">
          {([[clubCount, "Active clubs"], [studentCount, "Students"], [eventCount, "Upcoming events"]] as const).map(([v, l]) => (
            <div key={l} className="flex flex-col border-t-2 border-ink pt-5"><dt className="order-2 mt-3 font-semibold text-slate-500">{l}</dt><dd className="font-display text-6xl leading-none font-extrabold tracking-tight text-ink sm:text-8xl"><CountUp value={v} /></dd></div>
          ))}
        </dl>
      </section>

      <AdSlot placement="HOME_TOP" className="container-page mt-20 block" />

      <section className="container-page pt-28">
        <BigTitle kicker="How it works" title="From curious to committee" text="Four steps between your first visit and running a club of your own." />
        <ExpandCards items={[
          { title: "Discover", text: "Browse every club and event on campus, filtered by what you love.", href: "/clubs", cta: "Explore clubs", icon: Search, tone: "bg-brand-600 text-white" },
          { title: "Join", text: "Send a membership request in one click and get notified when it is approved.", href: user ? "/clubs" : "/register", cta: user ? "Find a club" : "Create an account", icon: UserPlus, tone: "bg-gold-400 text-ink" },
          { title: "Take part", text: "Register for events, keep your history in one place and get timely updates.", href: "/events", cta: "See events", icon: Ticket, tone: "bg-[#1f5f78] text-white" },
          { title: "Lead", text: "Propose a new club. Once the university approves it, you become its representative.", href: "/student/clubs#propose", cta: "Start a club", icon: Megaphone, tone: "bg-ink text-white" },
        ]} />
      </section>

      <section className="container-page pt-28">
        <BigTitle kicker="Clubs" title="Find your people" text="Communities run by students, for students." action={<ArrowLink href="/clubs" tone="outline">All clubs</ArrowLink>} />
        {featuredClubs.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredClubs.map((c) => <ClubCard key={c.id} club={c} memberCount={c._count.memberships} membership={mine.memberships.get(c.id)} />)}
          </div>
        ) : (
          <EmptyState icon={Users} title="No clubs yet" description="Approved clubs will appear here." />
        )}
      </section>

      <section className="container-page pt-28">
        <BigTitle kicker="Events" title="Happening on campus" action={<ArrowLink href="/events" tone="outline">All events</ArrowLink>} />
        {upcoming.length ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {upcoming.map((e) => <EventCard key={e.id} event={e} registered={mine.registrations.has(e.id)} viewer={viewer} />)}
            {upcoming.length < 3 && (
              <div className={`flex flex-col justify-end rounded-[1.75rem] bg-mint p-7 sm:p-9 ${upcoming.length === 1 ? "lg:col-span-2" : ""}`}>
                <h3 className="max-w-md text-3xl leading-[1.05] font-extrabold sm:text-4xl">More events are on the way</h3>
                <p className="mt-3 max-w-md text-lg leading-relaxed">Join a club and you get a notification as soon as it announces something new.</p>
                <ArrowLink href="/clubs" className="mt-7 self-start">Find a club</ArrowLink>
              </div>
            )}
          </div>
        ) : (
          <EmptyState icon={CalendarDays} title="No upcoming events" description="Check back soon for new events." />
        )}
      </section>

      <div className="container-page pt-20"><AdSlot placement="HOME_MIDDLE" /></div>

      {announcements.length > 0 && (
        <section className="container-page pt-16">
          <div className="rounded-[2.5rem] bg-ink p-6 text-white sm:p-12">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
              <h2 className="text-4xl leading-[1.02] font-extrabold text-white sm:text-6xl">On the notice board</h2>
              <ArrowLink href="/announcements" tone="light">All announcements</ArrowLink>
            </div>
            <div className={`grid gap-4 ${announcements.length > 1 ? "lg:grid-cols-[1.15fr_1fr]" : ""}`}>
              {announcements.slice(0, 1).map((a) => (
                <Link key={a.id} href="/announcements" className={`group flex min-h-80 flex-col rounded-[1.75rem] p-7 sm:p-9 ${a.pinned ? "bg-gold-400 text-ink" : "bg-brand-600 text-white"}`}>
                  <p className="text-sm font-bold">{a.pinned ? "Pinned" : a.category} · {a.club?.name ?? "University notice"}</p>
                  <h3 className={`mt-4 text-3xl leading-[1.05] font-extrabold sm:text-5xl ${a.pinned ? "text-ink" : "text-white"}`}>{a.title}</h3>
                  <p className="mt-4 line-clamp-3 max-w-xl text-lg leading-relaxed">{a.body}</p>
                  <p className="mt-auto pt-8 font-bold">{formatDate(a.createdAt)}</p>
                </Link>
              ))}
              {announcements.length > 1 && (
                <div className="grid gap-4">
                  {announcements.slice(1).map((a) => (
                    <Link key={a.id} href="/announcements" className="flex flex-col justify-center rounded-[1.75rem] bg-white/[0.08] p-7 transition hover:bg-white/[0.14]">
                      <p className="text-sm font-semibold text-white/75">{formatDate(a.createdAt)} · {a.club?.name ?? "University notice"}</p>
                      <h3 className="mt-2 text-2xl leading-tight font-extrabold text-white">{a.title}</h3>
                      <p className="mt-2 line-clamp-2 leading-relaxed text-white/75">{a.body}</p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <section className="container-page grid gap-10 pt-28 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="kicker mb-4">Questions</p>
          <h2 className="text-4xl leading-[1.02] font-extrabold sm:text-6xl">Good to know</h2>
          <p className="mt-5 max-w-sm text-lg leading-relaxed">Still stuck? Write to <a href={`mailto:${settings.contactEmail}`} className="font-bold text-brand-600 underline underline-offset-4">{settings.contactEmail}</a>.</p>
        </div>
        <Faq items={[
          ["How do I join a club?", flag(settings.membershipApproval) ? "Open the club's page and press Join. The club representative approves your request and you get a notification." : "Open the club's page and press Join. You become a member straight away."],
          ["Can I cancel an event registration?", "Yes. Open the event, or go to My Registrations in your dashboard, and cancel before the event starts."],
          ["Why can't I register for an event?", "Registration closes at the deadline or when every seat is taken. Some events are only for members of the club that runs them."],
          ["How do I start a new club?", "Send a proposal from My Clubs in your student dashboard. If the university approves it, you become the club's representative."],
        ]} />
      </section>

      {!user && (
        <section className="container-page pt-28">
          <div className="relative overflow-hidden rounded-[2.5rem] bg-brand-600 p-8 text-white sm:p-14 lg:p-20">
            <HangingU className="right-[8%] hidden h-[80%] w-52 [&>div]:bg-brand-800 md:block lg:w-64" />
            <div className="relative max-w-2xl">
              <h2 className="text-4xl leading-[1.02] font-extrabold text-white sm:text-6xl">Ready to get involved?</h2>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/85">Create your free student account with your university email and student ID to join clubs and register for events.</p>
              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
                <ArrowLink href="/register" tone="light">Create account</ArrowLink>
                <Link href="/login" className="font-bold underline underline-offset-4">I already have one</Link>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
