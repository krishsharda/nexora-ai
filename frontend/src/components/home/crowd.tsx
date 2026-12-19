"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const COUNT = 56;
const DRAWINGS = 15;

const spread = (i: number, step: number) => (i * step) % 1;

const PEOPLE = Array.from({ length: COUNT }, (_, i) => {
  const depth = i / (COUNT - 1);
  const seconds = 24 + spread(i, 0.755) * 36;
  const start = spread(i, 0.618);
  return {
    src: `/peeps/${((i * 7) % DRAWINGS) + 1}.svg`,
    depth,
    start,
    seconds,
    walksLeft: i % 4 < 2,
  };
});

export function Crowd({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lean = (e: PointerEvent) => ref.current?.style.setProperty("--lean", String(0.5 - e.clientX / innerWidth));
    addEventListener("pointermove", lean);
    return () => removeEventListener("pointermove", lean);
  }, []);

  return (
    <div ref={ref} aria-hidden className={cn("pointer-events-none relative overflow-hidden [--peep:88px] sm:[--peep:140px]", className)}>
      {PEOPLE.map((p, i) => (
        <div
          key={i}
          className={cn("absolute left-0 animate-walk transition-[translate] duration-500 ease-out motion-reduce:animate-none", i % 2 && "max-sm:hidden")}
          style={{
            top: `${p.depth * 55}%`,
            width: `calc(var(--peep) * ${(1 + p.depth * 0.9).toFixed(2)})`,
            translate: `calc(var(--lean, 0) * ${(p.depth * 4).toFixed(2)}vw)`,
            transform: `translateX(${(p.start * 105 - 10).toFixed(1)}vw)`,
            animationDuration: `${p.seconds.toFixed(1)}s`,
            animationDelay: `${(-p.start * p.seconds).toFixed(1)}s`,
            animationDirection: p.walksLeft ? "reverse" : "normal",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={p.src}
            alt=""
            width={240}
            height={324}
            className={cn("h-auto w-full", p.walksLeft && "-scale-x-100")}
            style={{ filter: p.depth < 0.8 ? `blur(${((0.8 - p.depth) * 2.4).toFixed(1)}px)` : undefined }}
          />
        </div>
      ))}
    </div>
  );
}
