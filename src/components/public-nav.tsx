"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { Avatar, Logo } from "./visuals";
import { logoutAction } from "@/app/actions/auth";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/clubs", label: "Clubs" },
  { href: "/events", label: "Events" },
  { href: "/announcements", label: "Announcements" },
  { href: "/about", label: "About Us" },
];

type NavUser = { name: string; role: string; avatar: string | null; home: string } | null;

export function PublicNav({ user, siteName }: { user: NavUser; siteName: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [pathname]);

  // The open phone menu covers the page: stop it scrolling behind, and let Esc close it.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50 h-0">
      <div className="container-page absolute inset-x-0 top-3 sm:top-4">
        <div className="flex h-16 items-center justify-between gap-3 rounded-full border border-line bg-white/95 pr-2 pl-5 shadow-[0_16px_40px_-24px_rgb(11_23_18/0.35)] backdrop-blur-md">
          <Link href="/" aria-label={`${siteName} home`}><Logo name={siteName} /></Link>

          <nav className="hidden items-center lg:flex" aria-label="Main">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.href) ? "page" : undefined}
                className={cn("rounded-full px-4 py-2 text-sm font-semibold transition", isActive(l.href) ? "bg-ink text-white" : "text-slate-600 hover:bg-ink/5 hover:text-ink")}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <div className="relative hidden lg:block">
                <button onClick={() => setMenu((m) => !m)} className="flex h-12 items-center gap-2.5 rounded-full bg-ink/5 pr-5 pl-1.5 transition hover:bg-ink/10" aria-expanded={menu} aria-haspopup="menu">
                  <Avatar name={user.name} src={user.avatar} size={36} className="ring-0" />
                  <span className="max-w-32 truncate text-sm font-bold text-ink">{user.name.replace(/^(dr|mr|mrs|ms|prof)\.?\s+/i, "").split(" ")[0]}</span>
                </button>
                {menu && (
                  <div role="menu" className="absolute right-0 mt-3 w-60 animate-fade-in rounded-[1.5rem] border border-line bg-white p-2 shadow-lift">
                    <Link href={user.home} className="flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold text-ink hover:bg-paper" role="menuitem">
                      <LayoutDashboard className="size-4" /> Dashboard
                    </Link>
                    {user.role === "REP" && (
                      <Link href="/student/dashboard" className="flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold text-ink hover:bg-paper" role="menuitem">
                        <LayoutDashboard className="size-4" /> Student dashboard
                      </Link>
                    )}
                    <form action={logoutAction}>
                      <button className="flex w-full items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-50" role="menuitem">
                        <LogOut className="size-4" /> Sign out
                      </button>
                    </form>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/login" className="btn btn-ghost hidden lg:inline-flex">Log in</Link>
                <Link href="/register" className="btn btn-primary h-12 max-[380px]:hidden">Register</Link>
              </>
            )}
            {user && <Link href={user.home} className="btn btn-primary h-12 max-[380px]:hidden lg:hidden">Dashboard</Link>}
            <button className="inline-flex size-12 items-center justify-center rounded-full bg-ink/5 text-ink transition hover:bg-ink hover:text-white lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open}>
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div role="dialog" aria-modal="true" aria-label="Menu" className="reveal-menu fixed inset-0 z-[70] flex flex-col overflow-y-auto bg-ink text-white lg:hidden">
          <div className="container-page flex items-center justify-between py-6">
            <Logo name={siteName} light />
            <button autoFocus onClick={() => setOpen(false)} className="inline-flex h-12 items-center gap-2 rounded-full bg-white/10 px-5 text-sm font-bold hover:bg-white hover:text-ink"><X className="size-4" /> Close</button>
          </div>
          <nav className="container-page flex-1 pt-4" aria-label="Mobile">
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={() => setOpen(false)} aria-current={isActive(l.href) ? "page" : undefined} className={cn("block py-4 font-display text-4xl font-extrabold tracking-tight transition hover:text-gold-400", isActive(l.href) && "text-gold-400")}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="container-page flex flex-wrap gap-3 py-8">
            {user ? (
              <>
                <Link href={user.home} className="btn btn-gold btn-lg flex-1">Dashboard</Link>
                <form action={logoutAction} className="flex-1"><button className="btn btn-lg w-full bg-white/10 text-white hover:bg-white/20">Sign out</button></form>
              </>
            ) : (
              <>
                <Link href="/register" onClick={() => setOpen(false)} className="btn btn-gold btn-lg flex-1">Register</Link>
                <Link href="/login" onClick={() => setOpen(false)} className="btn btn-lg flex-1 bg-white/10 text-white hover:bg-white/20">Log in</Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
