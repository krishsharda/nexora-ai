"use client";

import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

const ROLES = ["data analyst", "frontend developer", "product designer", "ML engineer", "sales manager"];

export function TypedRole() {
  const reduceMotion = useReducedMotion();
  const [role, setRole] = useState(0);
  const [length, setLength] = useState(ROLES[0].length);
  const [erasing, setErasing] = useState(true);

  useEffect(() => {
    if (reduceMotion) return;
    const full = length === ROLES[role].length;
    const timer = setTimeout(
      () => {
        if (erasing && length === 0) {
          setRole((role + 1) % ROLES.length);
          setErasing(false);
        } else if (!erasing && full) {
          setErasing(true);
        } else {
          setLength(length + (erasing ? -1 : 1));
        }
      },
      erasing && full ? 1600 : erasing ? 40 : 80,
    );
    return () => clearTimeout(timer);
  }, [role, length, erasing, reduceMotion]);

  return (
    <span aria-hidden className="font-medium text-white">
      {ROLES[role].slice(0, length)}
      <span className="ml-0.5 inline-block h-[1.1em] w-0.5 translate-y-[0.2em] bg-violet-400 motion-safe:animate-caret" />
    </span>
  );
}
