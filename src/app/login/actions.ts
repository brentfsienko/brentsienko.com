"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { BLOG_COOKIE, MAX_AGE_SECONDS, createSessionToken } from "@/lib/blog-session";
import {
  LOGIN_DESTINATIONS,
  isEmailLoginConfigured,
  isLoginDestination,
  sendLoginLink,
  verifyLoginToken,
} from "@/lib/login-link";

export type LoginLinkState = { error?: string; sent?: boolean };

export async function requestLoginLinkAction(
  _prev: LoginLinkState,
  formData: FormData,
): Promise<LoginLinkState> {
  if (!isEmailLoginConfigured()) {
    return { error: "Email sign-in isn't set up (ADMIN_EMAIL / BLOG_SESSION_SECRET)." };
  }
  const to = formData.get("to");
  if (!isLoginDestination(to)) return { error: "Unknown page." };
  try {
    await sendLoginLink(to);
  } catch (err) {
    console.error("[login] could not send link", err);
    return { error: "Couldn't send the email. Try again in a minute." };
  }
  return { sent: true };
}

export async function confirmLoginAction(formData: FormData) {
  const to = verifyLoginToken(String(formData.get("t") ?? ""));
  if (!to) redirect("/login?expired=1");
  const jar = await cookies();
  jar.set(BLOG_COOKIE, createSessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
  redirect(LOGIN_DESTINATIONS[to]);
}
