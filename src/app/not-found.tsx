import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 text-center">
      <div className="mb-5 flex size-20 items-center justify-center rounded-full bg-gold-400 text-ink"><Compass className="size-8" /></div>
      <h1 className="text-5xl font-extrabold sm:text-7xl">Page not found</h1>
      <p className="mt-2 max-w-md text-slate-500">The page you&apos;re looking for doesn&apos;t exist or may have been removed.</p>
      <div className="mt-6 flex gap-3">
        <Link href="/" className="btn btn-primary">Go home</Link>
        <Link href="/events" className="btn btn-outline">Browse events</Link>
      </div>
    </div>
  );
}
