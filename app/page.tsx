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

  if (checking) return <p>Checking sign-in…</p>;

  return (
    <main>
      <h1>Tasks</h1>
      <p>Keep track of what you need to do, with due dates. Sign in to see your tasks.</p>
      <button onClick={() => goToManagedPage()}>Sign in</button>
      <button onClick={() => goToManagedPage("sign-up")}>Create account</button>
    </main>
  );
}
