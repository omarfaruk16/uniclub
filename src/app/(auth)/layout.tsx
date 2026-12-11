import Link from "next/link";
import { Logo } from "@/components/visuals";
import { CampusScene } from "@/components/campus-scene";
import { NextEventCard, sceneData } from "@/components/scene-cards";
import { getSettings } from "@/lib/settings";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const [s, data] = await Promise.all([getSettings(), sceneData()]);
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10 lg:px-14 lg:py-8">
        <Link href="/" aria-label={`${s.siteName} home`} className="self-start"><Logo name={s.siteName} /></Link>
        <div className="auth on-paper mx-auto flex w-full max-w-[27rem] flex-1 flex-col justify-center py-12">{children}</div>
        <p className="text-sm text-slate-500">© {new Date().getFullYear()} {s.siteName}, {s.universityName}</p>
      </div>

      {/* Illustration: the logo's U holding the campus */}
      <div className="hidden p-4 pl-0 lg:block">
        <div className="sticky top-4 h-[calc(100dvh-2rem)] overflow-hidden rounded-[2.5rem] bg-brand-600">
          {s.authImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.authImage} alt="" className="absolute inset-0 size-full object-cover" />
          ) : (
            <>
              <div aria-hidden className="u-shape absolute top-0 left-1/2 h-[80%] w-[74%] -translate-x-1/2 bg-mint">
                <CampusScene className="absolute inset-0 size-full overflow-visible" />
              </div>
              <span aria-hidden className="absolute bottom-[15%] left-[9%] size-24 rounded-full bg-gold-400 xl:size-28" />
              <NextEventCard data={data} className="absolute right-[7%] bottom-[10%]" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
