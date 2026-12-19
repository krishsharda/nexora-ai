"use client";

import { useState } from "react";
import { CandidateAvatar } from "@/components/candidates/candidate-avatar";
import { AnimatedCard } from "@/components/ui/animated-card";
import { cn, scoreTone } from "@/lib/utils";

const CANDIDATES = [
  { name: "Aarav Mehta", role: "ML Engineer", score: 93, match: "Strong Match", skills: ["Python", "LLMs", "RAG"], years: "4 years" },
  { name: "Kavya Reddy", role: "MLOps Engineer", score: 86, match: "Strong Match", skills: ["Python", "RAG", "Docker"], years: "5 years" },
  { name: "Sneha Iyer", role: "ML Intern", score: 71, match: "Good Match", skills: ["Python", "LLMs", "RAG"], years: "6 months" },
];

const POSITIONS = [
  "z-20",
  "z-10 translate-x-[22%] translate-y-[8%] rotate-8 sm:translate-x-[38%]",
  "z-0 -translate-x-[22%] translate-y-[8%] -rotate-8 sm:-translate-x-[38%]",
];

export function CandidateFan() {
  const [active, setActive] = useState(0);

  return (
    <ul className="grid place-items-center py-6" aria-label="Candidates from the demo resumes">
      {CANDIDATES.map((c, i) => (
        <li
          key={c.name}
          className={cn(
            "w-56 [grid-area:1/1] transition-[translate,rotate] duration-300 ease-out sm:w-60",
            POSITIONS[(i - active + CANDIDATES.length) % CANDIDATES.length],
          )}
        >
          <AnimatedCard
            icon={<CandidateAvatar name={c.name} seed={c.name.split(" ")[0]} />}
            label={c.role}
            title={c.name}
            highlight={
              <>
                <span className={cn("font-semibold", scoreTone(c.score).text)}>{c.score}</span> · {c.match}
              </>
            }
            tags={c.skills}
            footer={`${c.years} of experience`}
            accent={scoreTone(c.score).border}
            onClick={() => setActive(i)}
          />
        </li>
      ))}
    </ul>
  );
}
