// Server-side helper that calls the Gemini REST API.
// The API key is read from an environment variable and never sent to the browser.

export class AIError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.status = status;
  }
}

function parseJson(text) {
  // Gemini sometimes wraps JSON in ```json fences even when asked not to
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
  return JSON.parse(cleaned);
}

export async function askGemini(prompt) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new AIError("The AI key is not configured. Add GEMINI_API_KEY to .env.local and restart the server.", 500);
  }

  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json", temperature: 0.4 },
      }),
    });
  } catch {
    throw new AIError("Could not reach the AI service. Check your internet connection.", 502);
  }

  if (!res.ok) {
    if (res.status === 429) throw new AIError("AI rate limit reached. Please wait a moment and try again.", 429);
    if (res.status === 400 || res.status === 403) {
      throw new AIError("The AI service rejected the request. Check that your GEMINI_API_KEY is valid.", 502);
    }
    throw new AIError(`AI service error (${res.status}).`, 502);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("");
  if (!text) throw new AIError("The AI returned an empty response. Please try again.", 502);

  try {
    return parseJson(text);
  } catch {
    throw new AIError("The AI returned an unreadable response. Please try again.", 502);
  }
}

export function planPrompt({ subject, topics, examDate, hoursPerDay, today }) {
  return `You are an expert study coach. Create a realistic day-by-day study plan.

Today's date: ${today}
Subject: ${subject}
Exam / deadline date: ${examDate}
Study hours available per day: ${hoursPerDay}
Topics or syllabus:
"""
${topics}
"""

Rules:
- Plan from today up to the day before the exam date, at most 14 days (if more days remain, plan the 14 days just before the exam).
- Spread topics sensibly, put harder topics earlier, and reserve the final day for revision.
- Each day's total hours must not exceed ${hoursPerDay}.
- Dates must be in YYYY-MM-DD format and in ascending order.

Respond ONLY with JSON in exactly this shape:
{"summary": "one or two sentence overview", "days": [{"date": "YYYY-MM-DD", "focus": "short title", "hours": 2, "tasks": ["specific task", "specific task"]}]}`;
}

export function summaryPrompt({ notes }) {
  return `You are a helpful tutor. Summarise the student's notes so they can revise quickly.

Notes:
"""
${notes}
"""

Respond ONLY with JSON in exactly this shape:
{"summary": "3-5 sentence summary", "keyPoints": ["short bullet", "short bullet"], "questions": [{"q": "practice question", "a": "short answer"}]}

Give 4-8 key points and 3-5 practice questions based only on the notes.`;
}
