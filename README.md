# MemoryMiles

A private, single-user digital memories archive for travel, childhood, family, school, college, and special occasions.

## Planned stack

- Next.js 16 (App Router) + TypeScript
- Tailwind CSS
- Neon PostgreSQL
- Drizzle ORM
- Cloudflare R2 for original photos and videos
- Vercel for hosting
- Custom single-admin authentication (no Google sign-in dependency)

## Core product decisions

- The application is private; there is no public user-facing travel platform.
- Sections and albums are database-driven and can be added, edited, reordered, and deleted from the dashboard.
- Original media is stored in a private Cloudflare R2 bucket. The database stores metadata and object keys, not binary media.
- Uploads use short-lived presigned URLs so large media files do not pass through Vercel Functions.
- Media is viewed inside the website using authenticated access and short-lived signed URLs.
- Secrets stay in server-side environment variables. Never commit `.env.local`.

## Planned sections

- Travel Memories
- Childhood Memories
- Family Memories
- School & College
- Special Moments

These are examples only; actual sections are created dynamically from the dashboard.

## Development

Requirements: Node.js 20.9+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill the required values in `.env.local` before enabling database, authentication, or media-storage integrations.

## Environment variables

See [`.env.example`](.env.example). Do not put secrets in variables prefixed with `NEXT_PUBLIC_`.

## Roadmap

1. Project foundation and shared UI shell
2. Neon + Drizzle schema and database health check
3. Secure single-admin login and protected dashboard
4. Private R2 bucket and direct presigned uploads
5. Dynamic sections and albums
6. Photo/video gallery, viewer, search, and filters
7. Vercel deployment, backups, and security checks

## Important

GitHub stores source code only. It is not used as photo/video storage. Keep an independent copy of original media as a backup.
