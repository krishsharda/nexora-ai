import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Recommendation } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function scoreTone(score: number) {
  if (score >= 80) return { text: "text-emerald-600", bar: "bg-emerald-500", stroke: "#10b981", soft: "bg-emerald-50", border: "border-t-emerald-500" };
  if (score >= 65) return { text: "text-violet-600", bar: "bg-violet-500", stroke: "#7c3aed", soft: "bg-violet-50", border: "border-t-violet-500" };
  if (score >= 50) return { text: "text-amber-600", bar: "bg-amber-500", stroke: "#f59e0b", soft: "bg-amber-50", border: "border-t-amber-500" };
  return { text: "text-rose-600", bar: "bg-rose-500", stroke: "#f43f5e", soft: "bg-rose-50", border: "border-t-rose-500" };
}

export const RECOMMENDATION_STYLES: Record<Recommendation, string> = {
  "Strong Match": "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  "Good Match": "bg-violet-50 text-violet-700 ring-violet-600/20",
  "Potential Match": "bg-amber-50 text-amber-700 ring-amber-600/20",
  "Weak Match": "bg-rose-50 text-rose-700 ring-rose-600/20",
};

export function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(iso));
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length || name === "Unknown") return "?";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

export function average(values: number[]) {
  return values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0;
}

export function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
}

export function downloadFile(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text]));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
