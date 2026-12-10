"use client";

import { useCallback, useEffect, useState } from "react";
import { Quote, RefreshCw } from "lucide-react";
import { Button, Card, ErrorMessage, Spinner } from "./ui";

/**
 * Fetches a motivational quote from a public REST API (DummyJSON)
 * and shows loading and error states.
 */
export default function QuoteCard() {
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("https://dummyjson.com/quotes/random", { signal });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const data = await res.json();
      setQuote({ text: data.quote, author: data.author });
    } catch (err) {
      if (err.name === "AbortError") return;
      setError("Couldn't load a quote right now. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return (
    <Card className="flex h-full flex-col justify-between bg-gradient-to-br from-brand-600 to-violet-600 text-white !border-transparent">
      <div>
        <Quote className="mb-3 h-6 w-6 opacity-70" />
        {loading && <Spinner label="Fetching a quote..." />}
        {error && <p className="text-sm text-white/90">{error}</p>}
        {!loading && quote && (
          <>
            <p className="text-lg font-medium leading-snug">&ldquo;{quote.text}&rdquo;</p>
            <p className="mt-2 text-sm text-white/80">— {quote.author}</p>
          </>
        )}
      </div>
      <Button variant="outline" size="sm" className="mt-4 self-start !bg-white/10 !text-white !border-white/30 hover:!bg-white/20" onClick={() => load()} disabled={loading}>
        <RefreshCw className="h-4 w-4" /> New quote
      </Button>
    </Card>
  );
}
