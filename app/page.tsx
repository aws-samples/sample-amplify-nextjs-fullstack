"use client";

import { useEffect, useState } from "react";
import { backend } from "@/lib/backend";

export default function Home() {
  const [checking, setChecking] = useState(true);

  // Creating the client on the home page also finishes a managed sign-in:
  // the user comes back here, and the SDK exchanges the one-time code for a
  // session, then opens the redirectUri (/tasks). Signed-in visitors go to /tasks.
  useEffect(() => {
    backend().auth.getSession().then(({ data }) => {
      if (data.session) location.replace("/tasks");
      else setChecking(false);
    });
  }, []);

  function goToManagedPage(page?: "sign-up") {
    location.assign(
      backend().auth.hostedSignInUrl({
        redirectUri: `${location.origin}/tasks`,
        page,
      }),
    );
  }

  if (checking) {
    return (
      <main>
        <p className="muted">Checking sign-in…</p>
      </main>
    );
  }

  return (
    <main>
      <h1 className="display">Tasks</h1>
      <p className="intro">Keep track of what you need to do, with due dates. Sign in to see your tasks.</p>
      <div className="actions">
        <button className="button" onClick={() => goToManagedPage()}>Sign in</button>
        <button className="button-secondary" onClick={() => goToManagedPage("sign-up")}>Create account</button>
      </div>

      {/* A static preview of the task list, styled like the real one. */}
      <ul className="preview" aria-hidden="true">
        {sampleTasks.map((task) => (
          <li key={task.title} className={task.done ? "task done" : "task"}>
            <div className="task-text">
              <span className="task-title">{task.title}</span>
              {task.dueInDays !== undefined && <span className="task-due">Due {daysFromToday(task.dueInDays)}</span>}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}

const sampleTasks = [
  { title: "Plan the team offsite", dueInDays: 3, done: false },
  { title: "Renew the domain", dueInDays: 9, done: false },
  { title: "Call the plumber", done: false },
  { title: "Write the release notes", done: true },
];

// Sample due dates count from today, so the preview never looks out of date.
function daysFromToday(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}
