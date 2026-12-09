# 🐦 Twitter Clone

A full-stack Twitter clone built with **Next.js 16 (App Router), TypeScript, Tailwind CSS and MongoDB**, as part of the ReDI School Full-Stack Bootcamp.

**Live demo:** https://twitter-clone-pied-five.vercel.app

## Features

**Tweets**
- Feed rendered on the server (newest first)
- Post tweets (max. 280 characters, live counter)
- Edit and delete your own tweets, report other users' tweets (⋯ menu)
- Tweet detail page with all replies

**Votes**
- 👍 / 👎 with **one vote per user**: click again to remove, or switch sides
- Your own vote is highlighted

**Comments**
- Reply to any tweet
- Edit / delete your own comments
- The tweet author can delete or report comments under their tweet
- 💬 comment count in the feed

**Users & security**
- Register / login with **bcrypt-hashed passwords**
- **JWT in an httpOnly cookie** (not readable by JavaScript)
- Every write action is checked **on the server** (401 not logged in, 403 not the owner)
- Protected profile page (`proxy.ts` + server-side check)
- Profile with joined date, tweet count and upvotes received

**UI**
- Responsive layout (sidebar on desktop, top bar on mobile)
- Colored avatars per user, relative time ("5m", "2h")

## Tech Stack

| Tool | Purpose |
|---|---|
| Next.js 16 (App Router) | pages, API route handlers, server rendering, proxy |
| React 19 + TypeScript | UI and type safety |
| Tailwind CSS 4 | styling, mobile-first |
| MongoDB Atlas + Mongoose | database, schemas and validation |
| bcryptjs + jsonwebtoken | password hashing and authentication |
| Vercel | hosting, automatic deployments |

## Architecture

```
Browser (forms, buttons)  ── fetch ──▶  API routes (app/api/…)  ──▶  MongoDB
Server Components (pages) ── direct ─▶  lib/ (tweets, comments)  ──▶  MongoDB
```

- **Server Components** (`page.tsx`, `TweetCard`) read the database directly. The HTML arrives already filled, including the current user's vote.
- **Client Components** (`TweetForm`, `TweetActions`, `CommentItem`, …) are only used where interactivity is needed. After a change they call `router.refresh()`.
- **Security in 3 layers:** UI (hide buttons) → `proxy.ts` (protects `/profile`) → **route handlers** check the JWT on every request (the real protection).

## Data Model

| Collection | Fields |
|---|---|
| `users` | `username` (unique), `passwordHash`, timestamps |
| `tweets` | `content`, `author`, `upvotedBy[]`, `downvotedBy[]`, `reportedBy[]`, timestamps |
| `comments` | `tweetId` (→ tweet), `author`, `content`, `reportedBy[]`, timestamps |

Votes and reports are stored as **sets of usernames** and changed atomically with `$addToSet` / `$pull`, so a user can never vote twice.

## API

| Method | Route | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | create an account | – |
| POST | `/api/auth/login` | log in (sets the cookie) | – |
| POST | `/api/auth/logout` | log out | – |
| GET | `/api/auth/me` | current user | – |
| GET | `/api/tweets` | all tweets | – |
| POST | `/api/tweets` | create a tweet | ✅ |
| PATCH | `/api/tweets/[id]` | vote `{ type: "up" \| "down" }` | ✅ |
| PUT | `/api/tweets/[id]` | edit a tweet | ✅ owner |
| DELETE | `/api/tweets/[id]` | delete a tweet (and its comments) | ✅ owner |
| POST | `/api/tweets/[id]/report` | report a tweet | ✅ |
| POST | `/api/tweets/[id]/comments` | reply to a tweet | ✅ |
| PUT | `/api/comments/[id]` | edit a comment | ✅ comment owner |
| DELETE | `/api/comments/[id]` | delete a comment | ✅ comment or tweet owner |
| POST | `/api/comments/[id]/report` | report a comment | ✅ |

## Getting Started

```bash
git clone https://github.com/nabilChemkhi/twitter-clone.git
cd twitter-clone
npm install
```

Create `.env.local` in the project root:

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/twitter-clone
JWT_SECRET=<a long random string>
```

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then:

```bash
npm run dev
```

Open http://localhost:3000

## Author

**Nabil Chemkhi** – [Portfolio](https://nabilchemkhi.github.io/portfolio/)