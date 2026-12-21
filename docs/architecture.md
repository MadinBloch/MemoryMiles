# MemoryMiles architecture

## Runtime
- Next.js App Router runs on Vercel.
- Server Components read private application data.
- Route Handlers perform mutations and issue short-lived upload/view URLs.
- Neon PostgreSQL is the source of truth for sections, albums, and media metadata.
- Cloudflare R2 is a private object store for original media and generated thumbnails.

## Data model
- `sections`: user-created top-level collections (Travel, Childhood, Family, etc.).
- `albums`: a trip, event, school year, or other collection within a section.
- `media`: image/video metadata plus the R2 object key and upload status.
- `tags` and `album_tags`: optional categorization.

## Upload lifecycle
1. Authenticated browser asks the server for an upload intent.
2. Server validates file type, size, album access, and quota policy.
3. Server creates a pending media row and a short-lived presigned R2 PUT URL.
4. Browser uploads directly to the private R2 bucket.
5. Browser confirms completion; server verifies the object and marks the row ready.
6. Gallery requests short-lived signed GET URLs for ready media.

Large file bodies must not be proxied through Vercel Functions. Do not make the R2 bucket public for convenience.

## Authentication
A single admin identity is configured using server-side environment variables. Store only a password hash, never a plaintext password. Use a high-entropy session secret and secure, HTTP-only, same-site cookies. Authorization must be checked in every protected Server Action, Route Handler, and data-access function; a Proxy check alone is not an authorization boundary.

## Backups
R2 is primary media storage, not the only copy. Maintain an independent offline or separate-cloud copy of original files. Back up PostgreSQL metadata separately.

## Environment
See `.env.example`. Only server-side code may read database credentials, admin secrets, or R2 credentials. Never use the `NEXT_PUBLIC_` prefix for secrets.
