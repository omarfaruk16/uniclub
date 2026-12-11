import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { ArrowLink } from "./blocks";
import type { Settings } from "@/lib/settings";

export function Footer({ settings }: { settings: Settings }) {
  return (
    <footer className="mt-28 px-3 pb-3 sm:px-6 sm:pb-6">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#ebe7dc] sm:rounded-[2.5rem]">
        <div className="px-6 sm:px-10 lg:px-14">
          <div className="flex flex-col items-start justify-between gap-8 py-14 md:flex-row md:items-center">
            <div>
              <h2 className="max-w-xl text-4xl leading-[1.02] font-extrabold sm:text-5xl">Your campus is busy. <span className="text-brand-600">Join in.</span></h2>
              <p className="mt-4 max-w-md text-slate-600">The club and event platform for {settings.universityName}. {settings.tagline}</p>
            </div>
            <ArrowLink href="/register" tone="green">Create a student account</ArrowLink>
          </div>
          <div className="grid gap-10 border-t border-ink/15 py-12 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <h3 className="mb-4 text-lg font-bold">Explore</h3>
              <ul className="space-y-3">
                {[["/clubs", "Explore clubs"], ["/events", "Upcoming events"], ["/announcements", "Announcements"], ["/about", "About us"]].map(([href, label]) => (
                  <li key={href}><Link href={href!} className="text-slate-600 underline-offset-4 hover:text-ink hover:underline">{label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-4 text-lg font-bold">Get involved</h3>
              <ul className="space-y-3">
                {[["/register", "Register as a student"], ["/login", "Log in"], ["/student/clubs#propose", "Start a club"]].map(([href, label]) => (
                  <li key={href}><Link href={href!} className="text-slate-600 underline-offset-4 hover:text-ink hover:underline">{label}</Link></li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="mb-4 text-lg font-bold">Contact</h3>
              <ul className="space-y-3 text-slate-600">
                <li className="flex gap-2.5"><MapPin className="mt-1 size-4 shrink-0 text-brand-600" aria-hidden />{settings.address}</li>
                <li className="flex gap-2.5"><Mail className="mt-1 size-4 shrink-0 text-brand-600" aria-hidden /><a href={`mailto:${settings.contactEmail}`} className="break-all underline-offset-4 hover:text-ink hover:underline">{settings.contactEmail}</a></li>
                <li className="flex gap-2.5"><Phone className="mt-1 size-4 shrink-0 text-brand-600" aria-hidden />{settings.contactPhone}</li>
              </ul>
            </div>
          </div>
          <p className="border-t border-ink/15 py-6 text-sm text-slate-600">© {new Date().getFullYear()} {settings.siteName}, {settings.universityName}. All rights reserved.</p>
        </div>
        <p aria-hidden className="footer-wordmark text-center font-display font-extrabold tracking-tighter whitespace-nowrap select-none">{settings.siteName}</p>
      </div>
    </footer>
  );
}
