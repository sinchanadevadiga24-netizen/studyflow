"use client";

import { useState } from "react";
import { Plus, Save, X } from "lucide-react";
import { Button, Field, inputClass } from "./ui";

const empty = { title: "", subject: "", dueDate: "", priority: "medium", notes: "" };

function validate(v) {
  const errors = {};
  if (!v.title.trim()) errors.title = "Please enter a task title.";
  else if (v.title.trim().length < 3) errors.title = "Title must be at least 3 characters.";
  if (!v.subject.trim()) errors.subject = "Please enter a subject.";
  if (!v.dueDate) errors.dueDate = "Please choose a due date.";
  return errors;
}

/**
 * Controlled form used for both creating and editing a task.
 * Props: initial (task to edit, optional), onSubmit(values), onCancel (optional)
 */
export default function TaskForm({ initial, onSubmit, onCancel }) {
  const editing = Boolean(initial);
  const [values, setValues] = useState(initial ? { ...empty, ...initial } : empty);
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    const { name, value } = e.target;
    const next = { ...values, [name]: value };
    setValues(next);
    if (errors[name]) setErrors(validate(next));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) return;
    onSubmit({
      title: values.title.trim(),
      subject: values.subject.trim(),
      dueDate: values.dueDate,
      priority: values.priority,
      notes: values.notes.trim(),
    });
    if (!editing) setValues(empty);
  }

  const err = (name) => (errors[name] ? { "aria-invalid": true, "aria-describedby": `${name}-error` } : {});

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Task title" htmlFor="title" error={errors.title}>
          <input id="title" name="title" value={values.title} onChange={handleChange} className={inputClass} placeholder="e.g. Revise Chapter 4" {...err("title")} />
        </Field>
        <Field label="Subject" htmlFor="subject" error={errors.subject}>
          <input id="subject" name="subject" value={values.subject} onChange={handleChange} className={inputClass} placeholder="e.g. Operating Systems" {...err("subject")} />
        </Field>
        <Field label="Due date" htmlFor="dueDate" error={errors.dueDate}>
          <input id="dueDate" name="dueDate" type="date" value={values.dueDate} onChange={handleChange} className={inputClass} {...err("dueDate")} />
        </Field>
        <Field label="Priority" htmlFor="priority">
          <select id="priority" name="priority" value={values.priority} onChange={handleChange} className={inputClass}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </Field>
      </div>
      <Field label="Notes (optional)" htmlFor="notes">
        <textarea id="notes" name="notes" rows={2} value={values.notes} onChange={handleChange} className={inputClass} placeholder="Anything to remember..." />
      </Field>
      <div className="flex gap-2">
        <Button type="submit">
          {editing ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editing ? "Save changes" : "Add task"}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            <X className="h-4 w-4" /> Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
