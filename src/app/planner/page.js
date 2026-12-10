"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, ListPlus, Sparkles } from "lucide-react";
import { Button, Card, ErrorMessage, Field, PageHeader, Spinner, inputClass } from "@/components/ui";
import { formatDate } from "@/components/TaskItem";
import { useTasks } from "@/context/TaskContext";
import { useAI } from "@/lib/useAI";

function tomorrow(offsetDays = 1) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export default function PlannerPage() {
  const { addTasks } = useTasks();
  const { data: plan, loading, error, run } = useAI();

  const [form, setForm] = useState({ subject: "", topics: "", examDate: tomorrow(7), hoursPerDay: 2 });
  const [formError, setFormError] = useState("");
  const [added, setAdded] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setAdded(false);
    if (!form.subject.trim()) return setFormError("Please enter the subject.");
    if (form.topics.trim().length < 10) return setFormError("Please list the topics you need to cover.");
    if (form.examDate <= new Date().toISOString().slice(0, 10)) return setFormError("Choose an exam date after today.");
    setFormError("");
    await run({ mode: "plan", ...form, hoursPerDay: Number(form.hoursPerDay) });
  }

  function addPlanToTasks() {
    const items = plan.days.flatMap((day) =>
      (day.tasks || []).map((text) => ({
        title: text,
        subject: form.subject.trim(),
        dueDate: day.date,
        priority: "medium",
        notes: day.focus ? `Focus: ${day.focus}` : "",
      }))
    );
    addTasks(items);
    setAdded(true);
  }

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="AI Study Planner"
        description="Tell the AI what you need to learn and when your exam is. It builds a realistic day-by-day plan, which you can add to your tasks."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="h-fit lg:col-span-2">
          <form onSubmit={handleSubmit} noValidate className="grid gap-4">
            <Field label="Subject" htmlFor="subject">
              <input id="subject" name="subject" value={form.subject} onChange={handleChange} className={inputClass} placeholder="e.g. Database Management Systems" />
            </Field>
            <Field label="Topics / syllabus" htmlFor="topics">
              <textarea id="topics" name="topics" rows={6} value={form.topics} onChange={handleChange} className={inputClass} placeholder={"ER diagrams\nNormalization\nSQL joins\nTransactions & ACID\nIndexing"} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Exam date" htmlFor="examDate">
                <input id="examDate" name="examDate" type="date" value={form.examDate} onChange={handleChange} className={inputClass} />
              </Field>
              <Field label="Hours per day" htmlFor="hoursPerDay">
                <input id="hoursPerDay" name="hoursPerDay" type="number" min="0.5" max="12" step="0.5" value={form.hoursPerDay} onChange={handleChange} className={inputClass} />
              </Field>
            </div>

            <ErrorMessage>{formError}</ErrorMessage>
            <Button type="submit" disabled={loading}>
              <Sparkles className="h-4 w-4" /> {loading ? "Generating plan..." : "Generate study plan"}
            </Button>
          </form>
        </Card>

        <div className="lg:col-span-3">
          {loading && (
            <Card>
              <Spinner label="The AI is building your plan. This can take a few seconds..." />
            </Card>
          )}

          {error && <ErrorMessage>{error}</ErrorMessage>}

          {!loading && !error && !plan && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
              Your plan will appear here.
            </div>
          )}

          {plan && (
            <div className="grid gap-4">
              <Card>
                <h2 className="text-lg font-bold">Your plan for {form.subject}</h2>
                <p className="mt-1 text-slate-600">{plan.summary}</p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Button onClick={addPlanToTasks} disabled={added}>
                    {added ? <CheckCircle2 className="h-4 w-4" /> : <ListPlus className="h-4 w-4" />}
                    {added ? "Added to tasks" : "Add all to my tasks"}
                  </Button>
                  {added && (
                    <Link href="/tasks" className="text-sm font-semibold text-brand-600 hover:underline">
                      View tasks
                    </Link>
                  )}
                </div>
              </Card>

              <ol className="grid gap-3">
                {plan.days.map((day) => (
                  <li key={day.date} className="animate-fade-up rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-slate-900">{formatDate(day.date)}</p>
                      {day.hours != null && (
                        <span className="inline-flex items-center gap-1 text-sm text-slate-500">
                          <Clock className="h-4 w-4" /> {day.hours}h
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-brand-700">{day.focus}</p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                      {(day.tasks || []).map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
