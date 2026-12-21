# MemoryMiles

A private, single-user digital memories archive for travel, childhood, family, school, college, and special occasions.

## Stack

- Next.js 16.5.3 (App Router) + React + TypeScript
- Tailwind CSS 4
- Neon PostgreSQL + Drizzle ORM
- Cloudflare R2 for original photos and videos
- Vercel for hosting
- Custom single-admin authentication (no Google sign-in dependency)

## Product decisions

- Private, single-user application. No public travel platform or public albums.
- Sections and albums are database-driven; add, edit, reorder, and delete them from the dashboard.
- Original media lives in a private Cloudflare R2 bucket. PostgreSQL stores metadata and object keys only.
- Browser-to-R2 uploads use short-lived presigned URLs. Large files must not be proxied through Vercel Functions.
- Media is displayed inside the website using authenticated access and short-lived signed URLs.
- Secrets stay server-side. Never commit `.env.local`.
- Keep an independent backup of original photos and videos.

## Current status

**Phase 1 – Project foundation:** initialized.

- Next.js App Router scaffold
- TypeScript and Tailwind CSS 4
- Neon serverless connection helper
- Initial Drizzle schema for sections, albums, media, and tags
- Environment variable example
- Private-by-default product notes

Database migrations, admin authentication, R2 upload flow, and gallery management are the next implementation phases. They are not active until credentials are configured and tested.

## Requirements

- Node.js 20.9 or newer (Node.js 22 recommended)
- npm

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `DATABASE_URL` in `.env.local` before running database commands.

## Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
npm run db:generate
npm run db:migrate
```

## Environment variables

See [`.env.example`](.env.example). Never prefix secrets with `NEXT_PUBLIC_`.

## Planned sections

Travel Memories, Childhood Memories, Family Memories, School & College, and Special Moments are suggested examples only. Actual sections are created dynamically from the dashboard.

## Roadmap

1. Project foundation (current)
2. Verify Neon connection and create migrations
3. Secure single-admin login and protected dashboard
4. Private R2 bucket and direct presigned uploads
5. Dynamic section and album management
6. Photo/video gallery, viewer, search, and filters
7. Vercel deployment, backups, and security checks

GitHub stores source code only; it is not used as photo/video storage.
