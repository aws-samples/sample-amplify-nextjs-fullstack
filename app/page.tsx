"use client";

import { useEffect, useState } from "react";
import { backend } from "@/lib/backend";

export default function Home() {
  const [email, setEmail] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  // Creating the client on the home page also finishes a managed sign-in:
  // the user comes back here, and the SDK exchanges the one-time code for a session.
  useEffect(() => {
    backend().auth.getSession().then(({ data }) => {
      setEmail(data.session?.user.email ?? null);
      setChecking(false);
    });
  }, []);

  function goToManagedPage(page?: "sign-up") {
    location.assign(
      backend().auth.hostedSignInUrl({
        redirectUri: `${location.origin}/`,
        page,
      }),
    );
  }

  async function signOut() {
    await backend().auth.signOut();
    location.reload();
  }

  if (checking) return <p>Checking sign-in…</p>;

  if (!email) {
    return (
      <main>
        <h1>Tasks</h1>
        <button onClick={() => goToManagedPage()}>Sign in</button>
        <button onClick={() => goToManagedPage("sign-up")}>Create account</button>
      </main>
    );
  }

  return (
    <main>
      <h1>Signed in as {email}</h1>
      <button onClick={signOut}>Sign out</button>
    </main>
  );
}
