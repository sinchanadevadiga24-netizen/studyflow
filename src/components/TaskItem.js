import { CalendarDays, Check, Pencil, Trash2 } from "lucide-react";
import { Button } from "./ui";

const priorityStyle = {
  high: "bg-red-100 text-red-700",
  medium: "bg-amber-100 text-amber-700",
  low: "bg-emerald-100 text-emerald-700",
};

export function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export function isOverdue(task) {
  if (task.done || !task.dueDate) return false;
  const today = new Date().toISOString().slice(0, 10);
  return task.dueDate < today;
}

/** Presentational card for one task; all actions come in as props. */
export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const overdue = isOverdue(task);

  return (
    <li className="animate-fade-up flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <button
        onClick={() => onToggle(task.id)}
        aria-label={task.done ? "Mark as not done" : "Mark as done"}
        aria-pressed={task.done}
        className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition ${
          task.done ? "border-emerald-500 bg-emerald-500 text-white" : "border-slate-300 hover:border-brand-500"
        }`}
      >
        {task.done && <Check className="h-4 w-4" />}
      </button>

      <div className="min-w-0 flex-1">
        <p className={`font-semibold ${task.done ? "text-slate-400 line-through" : "text-slate-900"}`}>{task.title}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-brand-50 px-2.5 py-0.5 font-semibold text-brand-700">{task.subject}</span>
          <span className={`rounded-full px-2.5 py-0.5 font-semibold capitalize ${priorityStyle[task.priority] || priorityStyle.medium}`}>
            {task.priority}
          </span>
          <span className={`inline-flex items-center gap-1 ${overdue ? "font-semibold text-red-600" : "text-slate-500"}`}>
            <CalendarDays className="h-3.5 w-3.5" />
            {formatDate(task.dueDate)}
            {overdue && " · Overdue"}
          </span>
        </div>
        {task.notes && <p className="mt-2 text-sm text-slate-600">{task.notes}</p>}
      </div>

      <div className="flex shrink-0 gap-1">
        <Button variant="ghost" size="sm" onClick={() => onEdit(task.id)} aria-label={`Edit ${task.title}`}>
          <Pencil className="h-4 w-4" />
        </Button>
        <Button variant="danger" size="sm" onClick={() => onDelete(task.id)} aria-label={`Delete ${task.title}`}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </li>
  );
}
