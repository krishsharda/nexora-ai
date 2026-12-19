"use client";

import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Candidate } from "@/lib/types";
import { scoreTone } from "@/lib/utils";

export function ScoreChart({ candidates, onSelect }: { candidates: Candidate[]; onSelect: (id: string) => void }) {
  const data = candidates.map((c) => ({ id: c.id, name: c.name.split(" ")[0], score: c.match_score }));
  return (
    <ResponsiveContainer width="100%" height={Math.max(160, data.length * 34)}>
      <BarChart data={data} layout="vertical" margin={{ left: 0, right: 16, top: 4, bottom: 4 }} barCategoryGap={8}>
        <XAxis type="number" domain={[0, 100]} hide />
        <YAxis type="category" dataKey="name" width={70} tickLine={false} axisLine={false} tick={{ fill: "#475569", fontSize: 12 }} />
        <Tooltip
          cursor={{ fill: "#f5f3ff" }}
          contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
          formatter={(v) => [`${v} / 100`, "Match score"]}
        />
        <Bar
          dataKey="score"
          radius={[0, 6, 6, 0]}
          background={{ fill: "#f1f5f9", radius: 6 }}
          className="cursor-pointer"
          onClick={(d) => d?.payload?.id && onSelect(d.payload.id)}
        >
          {data.map((d) => (
            <Cell key={d.id} fill={scoreTone(d.score).stroke} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
