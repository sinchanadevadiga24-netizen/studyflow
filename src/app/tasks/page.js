"use client";

import { useMemo, useState } from "react";
import { Search, Trash } from "lucide-react";
import { Button, Card, PageHeader, Spinner, inputClass } from "@/components/ui";
import TaskForm from "@/components/TaskForm";
import TaskItem from "@/components/TaskItem";
import { useTasks } from "@/context/TaskContext";

const filters = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "done", label: "Completed" },
];

export default function TasksPage() {
  const { tasks, ready, addTask, updateTask, toggleTask, deleteTask, clearCompleted } = useTasks();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks
      .filter((t) => (filter === "pending" ? !t.done : filter === "done" ? t.done : true))
      .filter((t) => !q || t.title.toLowerCase().includes(q) || t.subject.toLowerCase().includes(q))
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [tasks, filter, query]);

  const editing = tasks.find((t) => t.id === editingId);
  const hasCompleted = tasks.some((t) => t.done);

  return (
    <div className="animate-fade-up">
      <PageHeader title="Tasks" description="Create, edit, complete and delete your study tasks. Everything is saved in your browser." />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="h-fit lg:col-span-2">
          <h2 className="mb-4 text-lg font-bold">{editing ? "Edit task" : "New task"}</h2>
          {/* key forces the form to reset when switching between tasks */}
          <TaskForm
            key={editing ? editing.id : "new"}
            initial={editing}
            onSubmit={(values) => {
              if (editing) {
                updateTask(editing.id, values);
                setEditingId(null);
              } else {
                addTask(values);
              }
            }}
            onCancel={editing ? () => setEditingId(null) : undefined}
          />
        </Card>

        <div className="lg:col-span-3">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tasks or subjects..."
                aria-label="Search tasks"
                className={`${inputClass} pl-9`}
              />
            </div>
            <div className="flex gap-1 rounded-lg bg-slate-100 p-1" role="group" aria-label="Filter tasks">
              {filters.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  aria-pressed={filter === f.id}
                  className={`rounded-md px-3 py-1.5 text-sm font-semibold transition ${
                    filter === f.id ? "bg-white text-brand-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {!ready ? (
            <Spinner label="Loading your tasks..." />
          ) : visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <p className="font-medium text-slate-700">
                {tasks.length === 0 ? "No tasks yet" : "No tasks match your search or filter"}
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {tasks.length === 0 ? "Add your first task using the form." : "Try a different filter."}
              </p>
            </div>
          ) : (
            <ul className="grid gap-3">
              {visible.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onToggle={toggleTask}
                  onEdit={setEditingId}
                  onDelete={(id) => {
                    if (id === editingId) setEditingId(null);
                    deleteTask(id);
                  }}
                />
              ))}
            </ul>
          )}

          {hasCompleted && (
            <div className="mt-4 text-right">
              <Button variant="outline" size="sm" onClick={clearCompleted}>
                <Trash className="h-4 w-4" /> Clear completed
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
