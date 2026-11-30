"use client";

import { useActionState } from "react";
import { requestLoginLinkAction, type LoginLinkState } from "@/app/login/actions";
import type { LoginDestination } from "@/lib/login-link";

const initial: LoginLinkState = {};

export function LoginForm({
  to,
  button = "email me a sign-in link",
}: {
  to: LoginDestination;
  button?: string;
}) {
  const [state, formAction, pending] = useActionState(requestLoginLinkAction, initial);

  if (state.sent) {
    return (
      <p className="text-sm text-ink-soft">
        Sent. Check your email and open the link within 15 minutes.
      </p>
    );
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="to" value={to} />
      {state.error && <p className="text-sm text-flower">{state.error}</p>}
      <button type="submit" className="btn btn-solid" disabled={pending}>
        {pending ? "…" : button}
      </button>
    </form>
  );
}
