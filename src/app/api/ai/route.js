import { NextResponse } from "next/server";
import { AIError, askGemini, planPrompt, summaryPrompt } from "@/lib/gemini";

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function bad(message) {
  return NextResponse.json({ error: message }, { status: 400 });
}

// POST /api/ai   body: { mode: "plan" | "summary", ...fields }
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return bad("Request body must be valid JSON.");
  }

  const { mode } = body || {};

  try {
    if (mode === "plan") {
      const subject = String(body.subject || "").trim();
      const topics = String(body.topics || "").trim();
      const examDate = String(body.examDate || "").trim();
      const hoursPerDay = Number(body.hoursPerDay);

      if (!subject) return bad("Subject is required.");
      if (topics.length < 10) return bad("Please list your topics (at least 10 characters).");
      if (topics.length > 4000) return bad("Topics are too long (max 4000 characters).");
      if (!DATE_RE.test(examDate)) return bad("A valid exam date is required.");
      if (!Number.isFinite(hoursPerDay) || hoursPerDay < 0.5 || hoursPerDay > 12) {
        return bad("Hours per day must be between 0.5 and 12.");
      }

      const today = new Date().toISOString().slice(0, 10);
      if (examDate <= today) return bad("The exam date must be after today.");

      const result = await askGemini(planPrompt({ subject, topics, examDate, hoursPerDay, today }));
      if (!Array.isArray(result?.days)) throw new AIError("The AI returned an unexpected plan. Please try again.", 502);
      return NextResponse.json(result);
    }

    if (mode === "summary") {
      const notes = String(body.notes || "").trim();
      if (notes.length < 40) return bad("Please paste at least a few sentences of notes (40+ characters).");
      if (notes.length > 12000) return bad("Notes are too long (max 12000 characters).");

      const result = await askGemini(summaryPrompt({ notes }));
      if (!result?.summary) throw new AIError("The AI returned an unexpected summary. Please try again.", 502);
      return NextResponse.json(result);
    }

    return bad('Unknown mode. Use "plan" or "summary".');
  } catch (err) {
    if (err instanceof AIError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Something went wrong on the server." }, { status: 500 });
  }
}
