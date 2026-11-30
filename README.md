# brentsienko.com

Personal site — trees, bees, and a blog editor you sign in to by email link.

**Live:** [https://brentsienko-com.vercel.app](https://brentsienko-com.vercel.app) · domain planned: [https://brentsienko.com](https://brentsienko.com)

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS v4
- JetBrains Mono
- **Vercel Blob** for blog posts (private JSON blobs)
- Admin at `/blog/write`: sign in with a link emailed to you (Resend)

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Blog storage (Vercel Blob)

1. In the [Vercel dashboard](https://vercel.com/dashboard) → your project → **Storage** → create a **Blob** store (or run `vercel blob create-store` from this repo).
2. Connect it to the project — Vercel sets `BLOB_READ_WRITE_TOKEN`.
3. Pull env locally: `vercel env pull .env.local`
4. Also set:
   - `ADMIN_EMAIL` — where sign-in links go
   - `RESEND_API_KEY` — from resend.com (locally you can skip it: the link prints in the dev server log)
   - `EMAIL_FROM` — optional, e.g. `brentsienko.com <login@brentsienko.com>` once the domain is verified in Resend
   - `BLOG_SESSION_SECRET` — e.g. `openssl rand -base64 32`

Posts are stored as private blobs at `blog/posts/{slug}.json`. Photos are private blobs at `blog/images/…`, served at `/api/blog/photo/blog/images/…`, and land in the markdown as `![alt](/api/blog/photo/…)`.

## Deploy

Already linked to Vercel as `brentsienko-com`. Push to `main` or:

```bash
vercel deploy --prod
```

### Custom domain `brentsienko.com`

Vercel → Project → Settings → Domains → add apex + `www`, then at your registrar:

- **A** `@` → `76.76.21.21`
- **CNAME** `www` → `cname.vercel-dns.com`

## Routes

| Path | Notes |
|------|--------|
| `/` | Hero |
| `/work` | Sudoku + Benchmark |
| `/about` | Bio + resume PDF |
| `/blog` | Published posts |
| `/blog/write` | Email sign-in + editor |

Resume: [`public/BrentSienkoResume.pdf`](./public/BrentSienkoResume.pdf)
