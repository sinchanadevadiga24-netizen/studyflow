# StudyFlow: AI-Powered Study Planner

StudyFlow helps students stay on top of deadlines and revise smarter. Track study tasks, then let AI turn a syllabus and exam date into a day-by-day study plan, or condense long notes into a summary with practice questions.

**Live app:** _add your Vercel URL here_
**Repository:** _add your GitHub URL here_

## The problem

Students juggle many subjects and deadlines, and often don't know how to split a big syllabus across the days left before an exam. Long notes are also slow to revise. StudyFlow tackles both: a task manager keeps deadlines visible, and AI does the planning and summarising.

## Features

- **Dashboard**: pending, completed and overdue counts, progress, upcoming deadlines, and a motivational quote from a public REST API
- **Tasks (full CRUD)**: create, edit, complete, delete, search and filter tasks; data persists in the browser
- **AI Study Planner**: enter subject, topics, exam date and daily hours; Google Gemini returns a day-by-day plan you can add to your tasks in one click
- **AI Notes Summarizer**: paste notes; get a summary, key points and practice questions with reveal-able answers
- Responsive layout (mobile menu, flexbox and grid), loading and error states on every request, form validation

## Requirements checklist

| Requirement | Where |
| --- | --- |
| React / Next.js, functional components, JSX | `src/app`, `src/components` |
| Props and destructuring, reusable components | `components/ui.js`, `TaskItem`, `TaskForm` |
| Conditional rendering, dynamic lists | task list, plan days, key points |
| Routing and navigation | App Router pages + `Navbar` |
| `useState` / `useEffect`, event handling | all pages, `TaskContext`, `QuoteCard` |
| Objects and arrays in state | tasks array, form object |
| Controlled forms + validation | `TaskForm`, planner and summarizer forms |
| **Context API** (`createContext`, Provider, `useContext`) | `src/context/TaskContext.js`, used by Dashboard, Tasks and Planner |
| Tailwind CSS, flexbox/grid, responsive | whole UI |
| REST API with fetch, loading and error handling | `QuoteCard` (DummyJSON), `lib/useAI.js` |
| CRUD | Tasks page |
| **AI integration** (Google Gemini) | `src/app/api/ai/route.js`, `src/lib/gemini.js` |
| API keys in environment variables | `.env.local` (git-ignored) |

## Tech stack

Next.js 15 · React 19 · Tailwind CSS 4 · Lucide React · Google Gemini API

## Getting started

Requires Node.js 18.18+.

```bash
npm install
```

1. Get a free Gemini API key at https://aistudio.google.com/apikey
2. Copy `.env.example` to `.env.local` and paste your key:

```
GEMINI_API_KEY=your_key_here
```

3. Run the app:

```bash
npm run dev
# open http://localhost:3000
```

> **Never commit `.env.local`.** It is already listed in `.gitignore`. The key is only used in the server route (`/api/ai`) and is never sent to the browser.

Optional: set `GEMINI_MODEL` in `.env.local` to use a different Gemini model (default `gemini-2.5-flash`).

## Project structure

```
src/
├── app/
│   ├── layout.js            # wraps app in TaskProvider + Navbar
│   ├── page.js              # Dashboard
│   ├── tasks/page.js        # CRUD
│   ├── planner/page.js      # AI study planner
│   ├── summarizer/page.js   # AI notes summarizer
│   └── api/ai/route.js      # server route that calls Gemini
├── components/              # ui.js, Navbar, TaskForm, TaskItem, QuoteCard
├── context/TaskContext.js   # shared task state (Context API)
└── lib/                     # gemini.js (server helper), useAI.js (client hook)
```

## Deploying to Vercel

1. Push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "StudyFlow: AI study planner"
   git branch -M main
   git remote add origin https://github.com/<your-username>/studyflow.git
   git push -u origin main
   ```
2. On https://vercel.com choose **Add New → Project** and import the repo.
3. Under **Environment Variables**, add `GEMINI_API_KEY` with your key.
4. Click **Deploy**, then paste the live URL at the top of this README.

## Screenshots to submit

Take screenshots of: Dashboard, Tasks (with a few tasks), AI Planner with a generated plan, AI Summarizer with a result, and the mobile view. Add them to a `screenshots/` folder and link them here.
