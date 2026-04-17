"use client";

import { useMemo, useState } from "react";

import {
  buildDmcaNotice,
  DMCA_FIELD_STEPS,
  DMCA_PLATFORMS,
  type DmcaPlatform,
} from "@/lib/dmca";

type WizardStep = "intro" | "platform" | "fields" | "done";

function flattenFields() {
  const out: { stepTitle: string; field: (typeof DMCA_FIELD_STEPS)[0]["fields"][0] }[] = [];
  for (const block of DMCA_FIELD_STEPS) {
    for (const field of block.fields) {
      out.push({ stepTitle: block.title, field });
    }
  }
  return out;
}

const FLAT_FIELDS = flattenFields();

const fieldInputClass =
  "mt-4 w-full rounded-2xl border border-zinc-200 bg-white px-3 py-3 text-sm text-zinc-900 outline-none ring-1 ring-zinc-200 placeholder:text-zinc-400 focus:ring-2 focus:ring-oo-accent";

export default function DiyDmcaPage() {
  const [wizardStep, setWizardStep] = useState<WizardStep>("intro");
  const [platform, setPlatform] = useState<DmcaPlatform | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [fieldIndex, setFieldIndex] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [generated, setGenerated] = useState("");

  const flat = useMemo(() => FLAT_FIELDS, []);
  const currentEntry = flat[fieldIndex];
  const currentVal = currentEntry ? values[currentEntry.field.id] ?? "" : "";

  function resetWizard() {
    setWizardStep("intro");
    setPlatform(null);
    setValues({});
    setFieldIndex(0);
    setShowModal(false);
    setGenerated("");
  }

  function handleGenerate() {
    if (!platform) return;
    const missing = flat.filter((e) => e.field.required && !(values[e.field.id] || "").trim());
    if (missing.length > 0) {
      alert(`Please complete required fields: ${missing.map((m) => m.field.label).join(", ")}`);
      return;
    }
    setGenerated(buildDmcaNotice(platform, values));
    setShowModal(true);
    setWizardStep("done");
  }

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(generated);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = generated;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Toolkit</p>
        <h1 className="mt-1 font-heading text-2xl font-bold text-zinc-900 md:text-3xl">DIY DMCA notice</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-zinc-600">
          Draft a DMCA-style takedown letter for a selected platform. Fields follow a common U.S. DMCA Section 512(c)
          structure — this is <span className="font-medium text-zinc-800">not legal advice</span>; review before sending.
        </p>
      </div>

      <div className="mb-10 flex flex-wrap items-center gap-2 text-xs font-medium text-zinc-600">
        {(["intro", "platform", "fields", "done"] as const).map((s, i) => (
          <span key={s} className="flex items-center gap-2">
            {i > 0 ? <span className="text-zinc-400">→</span> : null}
            <span
              className={
                wizardStep === s ||
                (s === "done" && showModal) ||
                (s === "fields" && wizardStep === "fields")
                  ? "rounded-full bg-oo-accent px-3 py-1 font-semibold text-zinc-900"
                  : "rounded-full bg-zinc-200 px-3 py-1 text-zinc-600"
              }
            >
              {i + 1}.{" "}
              {s === "intro"
                ? "Start"
                : s === "platform"
                  ? "Platform"
                  : s === "fields"
                    ? "Your details"
                    : "Notice"}
            </span>
          </span>
        ))}
      </div>

      {wizardStep === "intro" && (
        <section className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm md:p-8">
          <h2 className="font-heading text-lg font-semibold text-zinc-900">Before you begin</h2>
          <ul className="mt-4 list-inside list-disc space-y-2 text-sm text-zinc-600">
            <li>You will choose which service hosts the infringing content.</li>
            <li>You will enter your contact details and describe your work and the infringement.</li>
            <li>At the end you will get copy-ready text to paste into the platform’s copyright form or email.</li>
          </ul>
          <button
            type="button"
            onClick={() => setWizardStep("platform")}
            className="mt-8 rounded-2xl bg-oo-accent px-5 py-3 text-sm font-semibold text-zinc-900 shadow-sm transition hover:brightness-95"
          >
            Continue
          </button>
        </section>
      )}

      {wizardStep === "platform" && (
        <section>
          <h2 className="mb-5 font-heading text-lg font-semibold text-zinc-900">Select platform</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {DMCA_PLATFORMS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setPlatform(p);
                  setFieldIndex(0);
                  setWizardStep("fields");
                }}
                className="rounded-2xl border border-zinc-200 bg-white px-4 py-4 text-left text-sm font-medium text-zinc-900 shadow-sm transition hover:border-oo-accent hover:ring-2 hover:ring-oo-accent/30"
              >
                {p.name}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setWizardStep("intro")}
            className="mt-8 text-sm font-semibold text-zinc-600 underline-offset-2 hover:underline"
          >
            Back
          </button>
        </section>
      )}

      {wizardStep === "fields" && platform && currentEntry && (
        <section className="rounded-3xl border border-zinc-200 bg-white p-7 shadow-sm md:p-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{platform.name}</p>
          <p className="mt-1 text-xs text-zinc-500">{currentEntry.stepTitle}</p>
          <h2 className="mt-3 font-heading text-lg font-semibold text-zinc-900">{currentEntry.field.label}</h2>
          <p className="mt-2 text-sm text-zinc-600">
            Step {fieldIndex + 1} of {flat.length}
          </p>

          {currentEntry.field.multiline ? (
            <textarea
              value={currentVal}
              onChange={(e) => setValues((v) => ({ ...v, [currentEntry.field.id]: e.target.value }))}
              rows={6}
              placeholder={currentEntry.field.placeholder}
              className={fieldInputClass}
              required={currentEntry.field.required}
            />
          ) : (
            <input
              type={currentEntry.field.id === "email" ? "email" : "text"}
              value={currentVal}
              onChange={(e) => setValues((v) => ({ ...v, [currentEntry.field.id]: e.target.value }))}
              placeholder={currentEntry.field.placeholder}
              className={fieldInputClass}
              required={currentEntry.field.required}
            />
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                if (fieldIndex <= 0) {
                  setWizardStep("platform");
                  return;
                }
                setFieldIndex((i) => i - 1);
              }}
              className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-100"
            >
              {fieldIndex === 0 ? "Change platform" : "Back"}
            </button>
            {fieldIndex < flat.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  if (currentEntry.field.required && !currentVal.trim()) return;
                  setFieldIndex((i) => i + 1);
                }}
                disabled={Boolean(currentEntry.field.required && !currentVal.trim())}
                className="rounded-2xl bg-oo-accent px-5 py-2.5 text-sm font-semibold text-zinc-900 hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGenerate}
                className="rounded-2xl bg-oo-accent px-5 py-2.5 text-sm font-semibold text-zinc-900 hover:brightness-95"
              >
                Generate notice
              </button>
            )}
          </div>
        </section>
      )}

      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dmca-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
              <h2 id="dmca-modal-title" className="font-heading text-lg font-semibold text-zinc-900">
                Your DMCA notice
              </h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void copyToClipboard()}
                  className="rounded-full bg-oo-accent px-4 py-2 text-xs font-semibold text-zinc-900 hover:brightness-95"
                >
                  Copy all
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetWizard();
                  }}
                  className="rounded-full border border-zinc-200 px-3 py-2 text-xs font-semibold text-zinc-700 hover:bg-zinc-50"
                >
                  Close
                </button>
              </div>
            </div>
            <textarea
              readOnly
              value={generated}
              className="h-[min(60vh,480px)] w-full resize-none border-0 bg-zinc-50 p-5 font-mono text-xs leading-relaxed text-zinc-800 focus:outline-none md:text-sm"
            />
            <p className="border-t border-zinc-200 px-5 py-3 text-xs text-zinc-600">
              Paste this into the platform’s copyright reporting form or email to their designated agent. Keep a copy
              for your records.
            </p>
          </div>
        </div>
      )}

      {wizardStep === "done" && !showModal && (
        <p className="text-sm text-zinc-600">
          <button type="button" onClick={resetWizard} className="font-semibold text-zinc-900 underline">
            Start over
          </button>
        </p>
      )}
    </main>
  );
}
