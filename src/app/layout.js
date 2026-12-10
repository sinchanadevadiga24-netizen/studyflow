import "./globals.css";
import Navbar from "@/components/Navbar";
import { TaskProvider } from "@/context/TaskContext";

export const metadata = {
  title: { default: "StudyFlow | AI Study Planner", template: "%s | StudyFlow" },
  description: "Plan your studies, track deadlines, and let AI build study schedules and summarise your notes.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        {/* Everything inside the provider can read and change the shared task list */}
        <TaskProvider>
          <Navbar />
          <main className="mx-auto max-w-6xl px-4 py-10">{children}</main>
          <footer className="border-t border-slate-200 py-6 text-center text-sm text-slate-500">
            StudyFlow · Built with Next.js, React, Tailwind CSS and Google Gemini
          </footer>
        </TaskProvider>
      </body>
    </html>
  );
}
