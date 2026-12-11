"use client";

import { useEffect, useRef, useState } from "react";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** One word of a headline that changes every few seconds. Screen readers get the first word only, so the sentence stays readable. */
export function TextRotator({ words, className = "" }: { words: string[]; className?: string }) {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<"" | "in" | "out">("");
  useEffect(() => {
    if (calm()) return;
    let t2: ReturnType<typeof setTimeout>;
    const t = setInterval(() => {
      if (document.hidden) return;
      setPhase("out");
      t2 = setTimeout(() => { setI((x) => (x + 1) % words.length); setPhase("in"); }, 380);
    }, 2400);
    return () => { clearInterval(t); clearTimeout(t2); };
  }, [words.length]);
  return (
    <span className={className}>
      <span className="sr-only">{words[0]}</span>
      <span aria-hidden key={i} className={`inline-block ${phase && `rotator-${phase}`}`}>{words[i]}</span>
    </span>
  );
}

/** Number that counts up once it scrolls into view. The server sends the final value. */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || calm() || value < 2) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, Math.max(0, (now - t0) / 1400));
        setN(Math.round(value * (p === 1 ? 1 : 1 - Math.pow(2, -10 * p))));
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.3 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref} className="tabular-nums">{n}</span>;
}
