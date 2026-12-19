import { useSyncExternalStore } from "react";
import type { SavedScreening, ScreeningResponse } from "./types";

const KEY = "hiremind:screenings:v1";
const MAX_SAVED = 30;
const EMPTY: SavedScreening[] = [];

let cache: SavedScreening[] | null = null;
const listeners = new Set<() => void>();

function read(): SavedScreening[] {
  if (cache) return cache;
  if (typeof window === "undefined") return EMPTY;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed) ? parsed : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache!;
}

function write(next: SavedScreening[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch (err) {
    console.warn("Could not save screenings to localStorage", err);
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useScreenings(): SavedScreening[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function useScreening(id: string | undefined): SavedScreening | undefined {
  return useScreenings().find((s) => s.screening_id === id);
}

export const screeningActions = {
  add(result: ScreeningResponse) {
    write([{ ...result, shortlisted: [] }, ...read()].slice(0, MAX_SAVED));
  },
  remove(screeningId: string) {
    write(read().filter((s) => s.screening_id !== screeningId));
  },
  toggleShortlist(screeningId: string, candidateId: string) {
    write(
      read().map((s) => {
        if (s.screening_id !== screeningId) return s;
        const on = s.shortlisted.includes(candidateId);
        return { ...s, shortlisted: on ? s.shortlisted.filter((id) => id !== candidateId) : [...s.shortlisted, candidateId] };
      }),
    );
  },
};
