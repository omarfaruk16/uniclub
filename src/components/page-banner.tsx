import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";
import { HangingU } from "./blocks";

export async function PageBanner({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  const { bannerImage } = await getSettings();
  const dark = Boolean(bannerImage);
  return (
    <section className={cn("relative overflow-hidden", dark && "bg-ink")}>
      {bannerImage ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={bannerImage} alt="" className="absolute inset-0 size-full object-cover" />
          <div className="absolute inset-0 bg-ink/70" />
        </>
      ) : (
        <HangingU className="right-[7%] hidden h-[78%] w-56 lg:block xl:w-64" />
      )}
      <div className="container-page relative pt-36 pb-14 sm:pt-44 sm:pb-16">
        <nav aria-label="Breadcrumb" className={cn("mb-5 flex items-center gap-1.5 text-sm font-semibold", dark ? "text-white/80" : "text-slate-500")}>
          <Link href="/" className="underline-offset-4 hover:underline">Home</Link>
          <ChevronRight className="size-3.5" aria-hidden />
          <span className={dark ? "text-white" : "text-ink"}>{title}</span>
        </nav>
        <h1 className={cn("max-w-3xl text-5xl leading-[0.98] font-extrabold sm:text-7xl", dark && "text-white")}>{title}</h1>
        <p className={cn("mt-6 max-w-2xl text-lg leading-relaxed sm:text-xl", dark ? "text-white/85" : "text-slate-600")}>{text}</p>
        {children}
      </div>
      {!dark && <div className="container-page"><div className="border-t-2 border-ink" /></div>}
    </section>
  );
}
