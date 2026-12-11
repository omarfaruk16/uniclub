import type { Metadata } from "next";
import Link from "next/link";
import { Bell, CalendarCheck, LayoutDashboard, ShieldCheck, Users, Building2 } from "lucide-react";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { PageBanner } from "@/components/page-banner";
import { BigTitle } from "@/components/blocks";

export const metadata: Metadata = { title: "About Us" };

export default async function AboutPage() {
  const [settings, clubs, students, events, regs] = await Promise.all([
    getSettings(),
    db.club.count({ where: { status: "APPROVED" } }),
    db.user.count({ where: { role: { in: ["STUDENT", "REP"] } } }),
    db.event.count({ where: { status: "PUBLISHED" } }),
    db.registration.count({ where: { status: "REGISTERED" } }),
  ]);

  const roles = [
    { icon: Users, title: "Students", text: "Discover clubs, request membership, register for events, follow announcements and keep a record of every event attended." },
    { icon: Building2, title: "Club representatives", text: "Maintain the club profile, approve members, publish events, manage registrations and attendance, and post notices." },
    { icon: ShieldCheck, title: "Administrators", text: "Approve clubs, manage users and representatives, oversee all events and announcements, and track platform analytics." },
  ];
  const features = [
    { icon: LayoutDashboard, title: "Role-based dashboards", text: "Each user sees exactly the tools for their role." },
    { icon: CalendarCheck, title: "Event registration", text: "Capacity limits, deadlines and members-only events." },
    { icon: Bell, title: "In-app notifications", text: "Updates on memberships, events and announcements." },
  ];

  return (
    <>
      <PageBanner title={`About ${settings.siteName}`} text={`The centralised club and event platform for ${settings.universityName}.`} />
      <div className="container-page space-y-28 pt-20">
        <section className="grid items-center gap-10 lg:grid-cols-2">
          <div className="prose-body">
            <h2 className="!mt-0 text-4xl leading-[1.02] font-extrabold text-slate-900 sm:text-5xl">Why we built it</h2>
            <p>
              Club information used to be scattered across notice boards, social media pages and group chats. Students missed events, clubs
              struggled to track registrations and the Student Affairs Office had no single view of campus activity.
            </p>
            <p>
              {settings.siteName} brings everything together: a public website where anyone can browse clubs, events and announcements, and
              dedicated dashboards for students, club representatives and administrators built on one shared account system.
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-10">
            {[
              [clubs, "Active clubs"],
              [students, "Registered students"],
              [events, "Events published"],
              [regs, "Event registrations"],
            ].map(([n, l]) => (
              <div key={l as string} className="border-t-2 border-ink pt-4">
                <dd className="font-display text-6xl leading-none font-extrabold tracking-tight text-ink sm:text-7xl">{n}</dd>
                <dt className="mt-3 font-semibold text-slate-500">{l}</dt>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <BigTitle title="Who it's for" />
          <div className="grid gap-6 md:grid-cols-3">
            {roles.map(({ icon: Icon, title, text }) => (
              <div key={title} className={`rounded-[1.75rem] p-7 ${title === "Students" ? "bg-ink text-white [&_h3]:text-white [&_p]:text-white/80" : "border border-line bg-white"}`}>
                <div className={`mb-12 flex size-14 items-center justify-center rounded-full ${title === "Students" ? "bg-gold-400 text-ink" : "bg-brand-600 text-white"}`}><Icon className="size-6" /></div>
                <h3 className="text-2xl font-extrabold">{title}</h3>
                <p className="mt-3 leading-relaxed text-slate-500">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-10 rounded-[2.5rem] bg-brand-600 p-8 sm:p-14 md:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon className="mb-3 size-7 text-gold-400" />
              <h3 className="text-2xl font-extrabold text-white">{title}</h3>
              <p className="mt-2 leading-relaxed text-white/85">{text}</p>
            </div>
          ))}
        </section>

        <section>
          <h2 className="max-w-2xl text-4xl leading-[1.02] font-extrabold sm:text-6xl">Questions or want to start a club?</h2>
          <p className="mt-5 max-w-xl text-lg">
            Write to <a href={`mailto:${settings.contactEmail}`} className="font-semibold text-brand-600 hover:underline">{settings.contactEmail}</a> or visit the {settings.address}.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/clubs" className="btn btn-primary">Explore clubs</Link>
            <Link href="/register" className="btn btn-outline">Create an account</Link>
          </div>
        </section>
      </div>
    </>
  );
}
