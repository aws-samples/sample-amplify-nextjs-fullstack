"use client";

import { useEffect, useState } from "react";
import { backend } from "@/lib/backend";

export default function Home() {
  const [email, setEmail] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    backend().auth.getSession().then(({ data }) => {
      setEmail(data.session?.user.email ?? null);
      setChecking(false);
    });
  }, []);

  async function signUp(form: FormData) {
    const { error } = await backend().auth.signUp.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (error) return setMessage(error.code ?? "Sign-up failed");
    location.reload();
  }

  async function signIn(form: FormData) {
    const { error } = await backend().auth.signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (error) return setMessage(error.code ?? "Sign-in failed");
    location.reload();
  }

  async function signOut() {
    await backend().auth.signOut();
    location.reload();
  }

  if (checking) return <p>Checking sign-in…</p>;

  if (!email) {
    return (
      <form action={signUp}>
        <h1>Auth test</h1>
        <input name="email" type="email" placeholder="Email" required />
        <input name="password" type="password" placeholder="Password" required minLength={8} />
        <button>Sign up</button>
        <button formAction={signIn}>Sign in</button>
        <p>{message}</p>
      </form>
    );
  }

  return (
    <main>
      <h1>Signed in as {email}</h1>
      <button onClick={signOut}>Sign out</button>
    </main>
  );
}
