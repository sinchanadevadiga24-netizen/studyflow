"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "studyflow-tasks";

// 1. Create the context
const TaskContext = createContext(null);

function makeId() {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// 2. Provider: holds the tasks array and exposes CRUD actions to the whole app
export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [ready, setReady] = useState(false);

  // Load saved tasks once on the client
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setTasks(JSON.parse(saved));
    } catch {
      /* ignore corrupted or unavailable storage */
    }
    setReady(true);
  }, []);

  // Save whenever tasks change (after the first load)
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      /* storage full or unavailable */
    }
  }, [tasks, ready]);

  // CREATE
  const addTask = useCallback((data) => {
    const task = { id: makeId(), done: false, createdAt: new Date().toISOString(), ...data };
    setTasks((prev) => [task, ...prev]);
    return task;
  }, []);

  const addTasks = useCallback((list) => {
    const created = list.map((data) => ({
      id: makeId(),
      done: false,
      createdAt: new Date().toISOString(),
      ...data,
    }));
    setTasks((prev) => [...created, ...prev]);
  }, []);

  // UPDATE
  const updateTask = useCallback((id, changes) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...changes } : t)));
  }, []);

  const toggleTask = useCallback((id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }, []);

  // DELETE
  const deleteTask = useCallback((id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearCompleted = useCallback(() => {
    setTasks((prev) => prev.filter((t) => !t.done));
  }, []);

  const value = useMemo(
    () => ({ tasks, ready, addTask, addTasks, updateTask, toggleTask, deleteTask, clearCompleted }),
    [tasks, ready, addTask, addTasks, updateTask, toggleTask, deleteTask, clearCompleted]
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

// 3. Custom hook that consumes the context with useContext
export function useTasks() {
  const ctx = useContext(TaskContext);
  if (!ctx) throw new Error("useTasks must be used inside <TaskProvider>");
  return ctx;
}
