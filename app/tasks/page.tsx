import { Suspense } from "react";
import { getSignedInBackend } from "@/lib/server";
import type { Tables } from "@/lib/db.types";
import { addTask, deleteTask, setDone, updateTask } from "./actions";
import { SignOutButton } from "./sign-out-button";

type Task = Pick<Tables<"tasks">, "id" | "title" | "due_date" | "done">;

export default function TasksPage() {
  return (
    <main>
      <h1>Tasks</h1>
      {/* The task list reads the session cookie, so it renders on each request. */}
      <Suspense fallback={<p>Loading your tasks…</p>}>
        <TaskList />
      </Suspense>
    </main>
  );
}

async function TaskList() {
  const { user, backend } = await getSignedInBackend();
  const { data: tasks, error } = await backend
    .from("tasks")
    .select("id, title, due_date, done")
    .order("done")
    .order("due_date", { nullsFirst: false })
    .order("created_at");
  if (error) throw new Error(error.message);

  return (
    <>
      <p>
        Signed in as {user.email} <SignOutButton />
      </p>

      <form action={addTask}>
        <input name="title" placeholder="New task" required maxLength={200} />
        <input name="due_date" type="date" aria-label="Due date" />
        <button>Add</button>
      </form>

      {tasks.length === 0 ? (
        <p>No tasks yet.</p>
      ) : (
        <ul>
          {tasks.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
        </ul>
      )}
    </>
  );
}

function TaskItem({ task }: { task: Task }) {
  return (
    <li>
      <form action={setDone.bind(null, task.id, !task.done)}>
        <button>{task.done ? "Undo" : "Done"}</button>
      </form>
      <span style={{ textDecoration: task.done ? "line-through" : undefined }}>{task.title}</span>
      {task.due_date && <span> (due {formatDate(task.due_date)})</span>}

      <details>
        <summary>Edit</summary>
        <form action={updateTask.bind(null, task.id)}>
          <input name="title" defaultValue={task.title} required maxLength={200} />
          <input name="due_date" type="date" defaultValue={task.due_date ?? ""} aria-label="Due date" />
          <button>Save</button>
        </form>
      </details>

      <form action={deleteTask.bind(null, task.id)}>
        <button>Delete</button>
      </form>
    </li>
  );
}

// due_date is a calendar date like "2026-12-05". Format it in UTC so it shows
// the same day everywhere, instead of shifting with the server's time zone.
function formatDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
