import type { JobPost, ScreeningResponse, Tone } from "./types";

// empty in production, where the API is on the same domain
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export class ApiError extends Error {}

async function readError(res: Response): Promise<string> {
  const body = await res.json().catch(() => null);
  if (typeof body?.detail === "string") return body.detail;
  if (Array.isArray(body?.detail)) return body.detail.map((d: { msg?: string }) => d.msg).join("; ");
  return `Request failed with status ${res.status}.`;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, init);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError("Can't reach the server. Check your connection and try again.");
  }
  if (!res.ok) throw new ApiError(await readError(res));
  return res.json() as Promise<T>;
}

export function getHealth(signal?: AbortSignal) {
  return request<{ ai_configured: boolean; model: string }>("/api/health", { signal });
}

export function screenResumes(jobDescription: string, files: File[], signal?: AbortSignal) {
  const form = new FormData();
  form.append("job_description", jobDescription);
  files.forEach((f) => form.append("files", f, f.name));
  return request<ScreeningResponse>("/api/screen", { method: "POST", body: form, signal });
}

export function generateJobPost(body: { job_description: string; company_name: string; tone: Tone }) {
  return request<JobPost>("/api/job-post", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
