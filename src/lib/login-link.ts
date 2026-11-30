import { createHmac, timingSafeEqual } from "crypto";

// Where a sign-in link can send you once it's used.
export const LOGIN_DESTINATIONS = {
  blog: "/blog/write",
  radio: "/api/radio/connect",
} as const;
export type LoginDestination = keyof typeof LOGIN_DESTINATIONS;

export function isLoginDestination(value: unknown): value is LoginDestination {
  return typeof value === "string" && value in LOGIN_DESTINATIONS;
}

const LINK_TTL_MS = 15 * 60 * 1000;

function sign(value: string) {
  const secret = process.env.BLOG_SESSION_SECRET;
  if (!secret) throw new Error("BLOG_SESSION_SECRET is not set");
  // "login-link:" keeps these signatures distinct from session cookies.
  return createHmac("sha256", secret).update(`login-link:${value}`).digest("hex");
}

export function createLoginToken(to: LoginDestination) {
  const payload = `${to}.${Date.now() + LINK_TTL_MS}`;
  return `${payload}.${sign(payload)}`;
}

/** Returns where to go if the token is valid and unexpired, otherwise null. */
export function verifyLoginToken(token: string | undefined): LoginDestination | null {
  if (!token || !process.env.BLOG_SESSION_SECRET) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [to, expires, signature] = parts;
  if (!isLoginDestination(to)) return null;
  const a = Buffer.from(signature);
  const b = Buffer.from(sign(`${to}.${expires}`));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const exp = Number(expires);
  if (!Number.isFinite(exp) || Date.now() > exp) return null;
  return to;
}

// Built from Vercel's own settings, never from the request's Host header,
// so nobody can get the email to contain a link to some other site.
function siteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_ENV === "production" && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

export function isEmailLoginConfigured() {
  return Boolean(process.env.ADMIN_EMAIL && process.env.BLOG_SESSION_SECRET);
}

export async function sendLoginLink(to: LoginDestination) {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) throw new Error("ADMIN_EMAIL is not set");
  const link = `${siteUrl()}/login?t=${encodeURIComponent(createLoginToken(to))}`;

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`\n[login] RESEND_API_KEY not set; sign-in link:\n${link}\n`);
      return;
    }
    throw new Error("RESEND_API_KEY is not set");
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      // onboarding@resend.dev works before your domain is verified, but only
      // to the email address you signed up to Resend with.
      from: process.env.EMAIL_FROM ?? "brentsienko.com <onboarding@resend.dev>",
      to: adminEmail,
      subject: "Your sign-in link",
      text: `Sign in to brentsienko.com:\n\n${link}\n\nThe link works for 15 minutes. If you didn't ask for it, ignore this email.`,
      html: `<p><a href="${link}">Sign in to brentsienko.com</a></p><p>The link works for 15 minutes. If you didn't ask for it, ignore this email.</p>`,
    }),
  });
  if (!res.ok) {
    throw new Error(`Resend error ${res.status}: ${await res.text()}`);
  }
}
