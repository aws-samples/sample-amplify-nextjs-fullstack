import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createServerAuth } from "@aws-amplifygen3/auth-js/server";
import { createClient } from "@aws-amplifygen3/backend-client-js";
import type { Database } from "./db.types";

const backendUrl = process.env.AMPLIFY_BACKEND_URL!;
const publishableKey = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!;

// Server code only. Reads the signed-in user from this request's session cookie,
// and returns a Data API client that acts as that user, so row-level security
// limits every query to their own rows. Signed-out visitors go to the home page.
export async function getSignedInBackend() {
  // The SDK checks the session against the current time. With Cache Components,
  // Next.js only allows that at request time, so wait for the request first.
  await connection();

  const auth = createServerAuth({
    baseUrl: `${backendUrl}/auth`,
    publishableKey,
    cookies: await cookies(),
  });
  const { data } = await auth.getSession();
  const session = data.session;
  if (!session) redirect("/");

  const backend = createClient<Database>(backendUrl, publishableKey, {
    webTokenProvider: () => session.access_token,
  });
  return { user: session.user, backend };
}
