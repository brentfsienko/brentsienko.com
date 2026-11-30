import type { Metadata } from "next";
import Link from "next/link";
import { verifyLoginToken } from "@/lib/login-link";
import { confirmLoginAction } from "./actions";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// The emailed link lands here. Signing in takes a button press rather than
// happening on page load, so email scanners that open links can't use it up.
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string; expired?: string }>;
}) {
  const { t } = await searchParams;
  const valid = verifyLoginToken(t) !== null;

  return (
    <div className="mx-auto max-w-sm px-4 py-16 sm:px-6">
      <h1 className="mb-4 text-2xl font-bold">sign in</h1>
      {valid ? (
        <form action={confirmLoginAction}>
          <input type="hidden" name="t" value={t} />
          <button type="submit" className="btn btn-solid">
            sign in
          </button>
        </form>
      ) : (
        <p className="text-sm text-ink-soft">
          That link has expired or isn&apos;t valid.{" "}
          <Link href="/blog/write">Send a new one</Link>.
        </p>
      )}
    </div>
  );
}
