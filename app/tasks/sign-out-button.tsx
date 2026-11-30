"use client";

import { useRouter } from "next/navigation";
import { backend } from "@/lib/backend";

// Signing out runs in the browser, where the SDK keeps the session.
export function SignOutButton() {
  const router = useRouter();

  async function signOut() {
    await backend().auth.signOut();
    router.replace("/");
  }

  return (
    <button className="text-button" onClick={signOut}>
      Sign out
    </button>
  );
}
