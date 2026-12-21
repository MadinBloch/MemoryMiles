# MemoryMiles

A private, single-admin memories archive for travel, childhood, family, school, college, and special occasions.

## Stack
- Next.js 16 App Router, React 19, TypeScript
- Tailwind CSS 4
- Neon PostgreSQL + Drizzle ORM
- Cloudflare R2 private object storage
- Vercel deployment
- Password-hash based single-admin authentication

## Implemented
- Private home page and admin login
- Signed, HTTP-only admin session cookie
- Dashboard with collection and album create, edit, and delete
- Album location, description, and date range fields
- Drizzle schema for sections, albums, media, and tags
- Direct browser-to-R2 uploads using short-lived presigned URLs
- Upload size/type checks and R2 object verification before marking media ready
- Authenticated, short-lived media viewing URLs
- Album photo/video gallery with filename/caption search
- Full-screen photo viewer
- R2 object cleanup when deleting albums or collections
- GitHub Actions lint, typecheck, and build workflow

## Configure later
1. Install Node.js 22.
2. Copy `.env.example` to `.env.local`.
3. Generate a password hash:
   ```bash
   node scripts/hash-password.mjs "use-a-long-unique-password"
   ```
4. Generate a session secret:
   ```bash
   openssl rand -base64 48
   ```
5. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, and `AUTH_SECRET`.
6. Add Neon `DATABASE_URL` and R2 credentials/endpoint.
7. Install and migrate:
   ```bash
   npm install
   npm run db:generate
   npm run db:migrate
   npm run dev
   ```

## Cloudflare R2 CORS
Apply the example in [`docs/r2-cors.json`](docs/r2-cors.json), replacing the production origin with your real domain. It allows browser `PUT` uploads and `GET`/`HEAD` media viewing. Keep the bucket private; do not enable public access. The R2 key must have permissions to put, get, head, and delete objects.

## Security and production notes
- Never commit `.env.local` or real credentials.
- Keep the R2 bucket private.
- The app creates a pending media record before upload and verifies the uploaded object's size and MIME type before marking it ready.
- Original files are stored in R2; PostgreSQL stores metadata and object keys.
- Keep a separate backup of original media.
- Test database and R2 flows end-to-end with real credentials before production use.
- Configure all environment variables in Vercel as well as locally.
