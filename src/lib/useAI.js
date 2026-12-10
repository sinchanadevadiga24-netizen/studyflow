"use client";

import { useCallback, useState } from "react";

/** Calls our /api/ai route and tracks loading, error and data state. */
export function useAI() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const run = useCallback(async (payload) => {
    setLoading(true);
    setError("");
    setData(null);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
      setData(json);
      return json;
    } catch (err) {
      setError(err.message || "Something went wrong.");
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, run, reset: () => setData(null) };
}
