"use client";

import { FileText, Upload, UploadCloud, Wand2, X } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn, formatBytes } from "@/lib/utils";

const MAX_FILES = 20;
const MAX_TOTAL_MB = 4; // Vercel rejects requests over 4.5 MB

const sizeOf = (files: File[]) => files.reduce((n, f) => n + f.size, 0);

interface Props {
  files: File[];
  onChange: (files: File[]) => void;
  onReject: (message: string) => void;
  onTryDemo: () => void;
  demoLoading: boolean;
  disabled: boolean;
}

export function FileDropzone({ files, onChange, onReject, onTryDemo, demoLoading, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function addFiles(incoming: FileList) {
    const pdfs = [...incoming].filter((f) => f.name.toLowerCase().endsWith(".pdf"));
    const added = pdfs.filter((f) => !files.some((x) => x.name === f.name && x.size === f.size));
    const next = [...files, ...added];

    if (pdfs.length < incoming.length) onReject("Only PDF files are supported");
    if (next.length > MAX_FILES) return onReject(`You can screen ${MAX_FILES} resumes at a time`);
    if (sizeOf(next) > MAX_TOTAL_MB * 1024 * 1024) return onReject(`Those add up to more than ${MAX_TOTAL_MB} MB. Screen them in smaller batches.`);
    onChange(next);
  }

  const browse = () => inputRef.current?.click();

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center rounded-2xl border-2 border-dashed px-6 text-center transition-colors",
          files.length ? "py-5" : "py-9",
          dragging ? "border-violet-500 bg-violet-50/70" : "border-slate-200 bg-slate-50/50",
          disabled && "opacity-60",
        )}
      >
        {!files.length && (
          <span className="mb-3 grid size-12 place-items-center rounded-2xl bg-white shadow-card ring-1 ring-slate-200">
            <UploadCloud className="size-5 text-violet-600" />
          </span>
        )}
        <p className="text-sm font-semibold text-navy-900">{dragging ? "Drop to add them" : "Drag resumes here"}</p>
        <p className="mt-1 text-xs text-slate-500">
          Up to {MAX_FILES} PDFs, {MAX_TOTAL_MB} MB in total. Scanned ones work too.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Button variant="secondary" size="sm" onClick={browse} disabled={disabled}>
            <Upload className="size-3.5" />
            {files.length ? "Add more" : "Choose files"}
          </Button>
          {!files.length && (
            <Button variant="ghost" size="sm" onClick={onTryDemo} disabled={disabled || demoLoading}>
              <Wand2 className="size-3.5" />
              {demoLoading ? "Loading…" : "Try demo data"}
            </Button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {files.length > 0 && (
        <>
          <ul className="scroll-thin mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
            {files.map((f, i) => (
              <li
                key={`${f.name}-${f.size}`}
                className="flex animate-fade-up items-center gap-3 rounded-xl border border-slate-200/80 bg-white px-3 py-2"
                style={{ animationDelay: `${Math.min(i, 8) * 30}ms` }}
              >
                <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-violet-50 text-violet-600">
                  <FileText className="size-4" />
                </span>
                <p className="min-w-0 flex-1 truncate text-sm font-medium text-slate-800">{f.name}</p>
                <span className="shrink-0 text-xs tabular-nums text-slate-400">{formatBytes(f.size)}</span>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onChange(files.filter((_, j) => j !== i))}
                  className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:opacity-40"
                  aria-label={`Remove ${f.name}`}
                >
                  <X className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span className="tabular-nums">
              {files.length} file{files.length === 1 ? "" : "s"} · {formatBytes(sizeOf(files))}
            </span>
            <button type="button" onClick={() => onChange([])} disabled={disabled} className="font-medium hover:text-rose-600 disabled:opacity-40">
              Clear all
            </button>
          </div>
        </>
      )}
    </div>
  );
}
