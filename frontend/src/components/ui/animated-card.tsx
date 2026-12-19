"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import Link from "next/link";
import { Chip } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

const MAX_TILT = 8;
const SPRING = { stiffness: 300, damping: 20, mass: 0.5 };
const STRETCHED =
  "text-left after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-violet-500";

interface AnimatedCardProps {
  icon: React.ReactNode;
  label: React.ReactNode;
  title: string;
  highlight: React.ReactNode;
  tags?: string[];
  footer: React.ReactNode;
  badge?: string;
  accent?: string;
  href?: string;
  onClick?: () => void;
  className?: string;
}

export function AnimatedCard({ icon, label, title, highlight, tags, footer, badge, accent = "border-t-violet-500", href, onClick, className }: AnimatedCardProps) {
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [MAX_TILT, -MAX_TILT]), SPRING);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-MAX_TILT, MAX_TILT]), SPRING);

  function tilt(e: React.MouseEvent<HTMLDivElement>) {
    if (reduceMotion) return;
    const box = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - box.left) / box.width - 0.5);
    y.set((e.clientY - box.top) / box.height - 0.5);
  }

  function reset() {
    x.set(0);
    y.set(0);
  }

  return (
    <motion.div
      onMouseMove={tilt}
      onMouseLeave={reset}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className={cn(
        "relative flex h-full flex-col rounded-2xl border border-t-4 border-slate-200/70 bg-white p-5 text-slate-900 shadow-card transition-shadow duration-300 hover:shadow-pop",
        accent,
        className,
      )}
    >
      {badge && <span className="absolute -top-3.5 left-5 rounded-full bg-violet-600 px-2.5 py-0.5 text-xs font-semibold text-white">{badge}</span>}
      <div className="flex items-center gap-3">
        {icon}
        <span className="min-w-0 truncate text-sm font-semibold text-slate-600">{label}</span>
      </div>
      <h3 className="mt-4 font-display text-base font-semibold leading-snug text-navy-900">
        {href ? (
          <Link href={href} className={STRETCHED}>
            {title}
          </Link>
        ) : onClick ? (
          <button type="button" onClick={onClick} className={STRETCHED}>
            {title}
          </button>
        ) : (
          title
        )}
      </h3>
      <div className="mt-1 text-sm text-slate-600">{highlight}</div>
      {tags && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <Chip key={tag}>{tag}</Chip>
          ))}
        </div>
      )}
      <div className="mt-auto pt-4 text-xs text-slate-500">{footer}</div>
    </motion.div>
  );
}
