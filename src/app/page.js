"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, CalendarClock, CheckCircle2, ListTodo, Sparkles, FileText } from "lucide-react";
import { Card, PageHeader, Spinner } from "@/components/ui";
import QuoteCard from "@/components/QuoteCard";
import { formatDate, isOverdue } from "@/components/TaskItem";
import { useTasks } from "@/context/TaskContext";

function StatCard({ icon: Icon, label, value, tone }) {
  return (
    <Card className="flex items-center gap-4">
      <span className={`grid h-12 w-12 place-items-center rounded-xl ${tone}`}>
        <Icon className="h-6 w-6" />
      </span>
      <div>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </Card>
  );
}

export default function DashboardPage() {
  const { tasks, ready } = useTasks();

  const completed = tasks.filter((t) => t.done).length;
  const overdue = tasks.filter(isOverdue).length;
  const pending = tasks.length - completed;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  const upcoming = tasks
    .filter((t) => !t.done)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  return (
    <div className="animate-fade-up">
      <PageHeader
        title="Your study dashboard"
        description="See what's due, track your progress, and let AI plan your revision."
      />

      {!ready ? (
        <Spinner label="Loading your tasks..." />
      ) : (
        <div className="grid gap-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={ListTodo} label="Pending tasks" value={pending} tone="bg-brand-50 text-brand-600" />
            <StatCard icon={CheckCircle2} label="Completed" value={completed} tone="bg-emerald-50 text-emerald-600" />
            <StatCard icon={AlertTriangle} label="Overdue" value={overdue} tone="bg-red-50 text-red-600" />
            <StatCard icon={CalendarClock} label="Progress" value={`${progress}%`} tone="bg-amber-50 text-amber-600" />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold">Coming up</h2>
                <Link href="/tasks" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
                  All tasks <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {upcoming.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center">
                  <p className="font-medium text-slate-700">Nothing due. Nice!</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Add a task, or let the AI Planner create a schedule for your next exam.
                  </p>
                  <Link href="/planner" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">
                    Try the AI Planner <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {upcoming.map((t) => (
                    <li key={t.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-slate-900">{t.title}</p>
                        <p className="text-sm text-slate-500">{t.subject}</p>
                      </div>
                      <span className={`shrink-0 text-sm ${isOverdue(t) ? "font-semibold text-red-600" : "text-slate-500"}`}>
                        {formatDate(t.dueDate)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <QuoteCard />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Link href="/planner">
              <Card className="h-full transition hover:-translate-y-1 hover:border-brand-500 hover:shadow-md">
                <Sparkles className="mb-3 h-6 w-6 text-brand-600" />
                <h3 className="font-bold">AI Study Planner</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Enter your topics and exam date. Get a day-by-day plan you can add to your tasks in one click.
                </p>
              </Card>
            </Link>
            <Link href="/summarizer">
              <Card className="h-full transition hover:-translate-y-1 hover:border-brand-500 hover:shadow-md">
                <FileText className="mb-3 h-6 w-6 text-brand-600" />
                <h3 className="font-bold">AI Notes Summarizer</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Paste long notes and get a summary, key points, and practice questions to test yourself.
                </p>
              </Card>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
