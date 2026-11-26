import { createClient } from "@aws-amplifygen3/backend-client-js";

let client: ReturnType<typeof createClient> | undefined;

export function backend() {
  // sessionStore: "cookie" keeps a deployed app's session in a cookie on the app's own
  // domain, so server code (createServerAuth) can read it. Locally it has no effect.
  client ??= createClient(process.env.AMPLIFY_BACKEND_URL!, process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!, {
    auth: { sessionStore: "cookie" },
  });
  return client;
}
