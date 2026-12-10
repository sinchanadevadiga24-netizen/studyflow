"use client";

import { useState } from "react";
import { ChevronDown, FileText, Sparkles } from "lucide-react";
import { Button, Card, ErrorMessage, PageHeader, Spinner, inputClass } from "@/components/ui";
import { useAI } from "@/lib/useAI";

function Question({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="rounded-xl border border-slate-200 bg-white">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 p-4 text-left font-semibold text-slate-900"
      >
        {q}
        <ChevronDown className={`h-5 w-5 shrink-0 text-slate-400 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <p className="border-t border-slate-100 px-4 pb-4 pt-3 text-sm text-slate-600">{a}</p>}
    </li>
  );
}

export default function SummarizerPage() {
  const { data, loading, error, run } = useAI();
  const [notes, setNotes] = useState("");
  const [formError, setFormError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (notes.trim().length < 40) return setFormError("Please paste at least a few sentences of notes.");
    setFormError("");
    await run({ mode: "summary", notes });
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="AI Notes Summarizer"
        description="Paste your lecture notes or a textbook section. Get a short summary, key points, and practice questions to test yourself."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="h-fit">
          <form onSubmit={handleSubmit} noValidate className="grid gap-4">
            <div>
              <label htmlFor="notes" className="mb-1.5 block text-sm font-semibold text-slate-700">
                Your notes
              </label>
              <textarea
                id="notes"
                rows={14}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={12000}
                className={inputClass}
                placeholder="Paste your notes here..."
              />
              <p className="mt-1 text-right text-xs text-slate-400">{notes.length} / 12000</p>
            </div>
            <ErrorMessage>{formError}</ErrorMessage>
            <Button type="submit" disabled={loading}>
              <Sparkles className="h-4 w-4" /> {loading ? "Summarising..." : "Summarise my notes"}
            </Button>
          </form>
        </Card>

        <div>
          {loading && (
            <Card>
              <Spinner label="Reading your notes..." />
            </Card>
          )}
          {error && <ErrorMessage>{error}</ErrorMessage>}

          {!loading && !error && !data && (
            <div className="grid place-items-center rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
              <FileText className="mb-2 h-8 w-8 text-slate-300" />
              Your summary will appear here.
            </div>
          )}

          {data && (
            <div className="grid gap-4">
              <Card>
                <h2 className="mb-2 text-lg font-bold">Summary</h2>
                <p className="text-slate-700">{data.summary}</p>
              </Card>

              {Array.isArray(data.keyPoints) && data.keyPoints.length > 0 && (
                <Card>
                  <h2 className="mb-2 text-lg font-bold">Key points</h2>
                  <ul className="list-disc space-y-1.5 pl-5 text-slate-700">
                    {data.keyPoints.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </Card>
              )}

              {Array.isArray(data.questions) && data.questions.length > 0 && (
                <div>
                  <h2 className="mb-2 text-lg font-bold">Test yourself</h2>
                  <ul className="grid gap-2">
                    {data.questions.map((item, i) => (
                      <Question key={i} q={item.q} a={item.a} />
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
