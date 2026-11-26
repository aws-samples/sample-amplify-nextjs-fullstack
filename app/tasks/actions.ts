"use server";

import { refresh } from "next/cache";
import { getSignedInBackend } from "@/lib/server";

// Each action runs on the server as the signed-in user. The task id comes from
// the browser, but row-level security only lets a user change their own tasks.
// An update or delete that matches no row returns [] with no error, so each one
// asks for the changed row back (.select) and checks it.

function readTaskForm(form: FormData) {
  const dueDate = String(form.get("due_date") ?? "");
  return {
    title: String(form.get("title") ?? "").trim(),
    due_date: dueDate || null,
  };
}

export async function addTask(form: FormData) {
  const { backend } = await getSignedInBackend();
  const { error } = await backend.from("tasks").insert(readTaskForm(form));
  if (error) throw new Error(error.message);
  refresh();
}

export async function updateTask(id: number, form: FormData) {
  const { backend } = await getSignedInBackend();
  const { data, error } = await backend.from("tasks").update(readTaskForm(form)).eq("id", id).select("id");
  if (error) throw new Error(error.message);
  if (data.length === 0) throw new Error("Task not found.");
  refresh();
}

export async function setDone(id: number, done: boolean) {
  const { backend } = await getSignedInBackend();
  const { data, error } = await backend.from("tasks").update({ done }).eq("id", id).select("id");
  if (error) throw new Error(error.message);
  if (data.length === 0) throw new Error("Task not found.");
  refresh();
}

export async function deleteTask(id: number) {
  const { backend } = await getSignedInBackend();
  const { data, error } = await backend.from("tasks").delete().eq("id", id).select("id");
  if (error) throw new Error(error.message);
  if (data.length === 0) throw new Error("Task not found.");
  refresh();
}
