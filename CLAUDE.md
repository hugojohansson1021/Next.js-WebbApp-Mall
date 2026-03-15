# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Swedish-language web application template. Built with Next.js 15 App Router, deployed on Vercel. Includes admin panel with article management, contact messages, cron jobs, and security monitoring.

## Commands

- `npm run dev` - Start dev server with Turbopack (port 3000)
- `npm run build` - Production build
- `npm run lint` - ESLint check
- `npm start` - Start production server

## Tech Stack

- **Framework:** Next.js 15 (App Router, React 19, TypeScript)
- **Styling:** Tailwind CSS v4 with `tw-animate-css`
- **UI Components:** shadcn/ui (New York style, Radix primitives, Lucide icons)
- **Database:** MongoDB via Mongoose (connection in `src/lib/mongodb.ts`) + raw MongoClient for auth
- **Auth:** NextAuth v4 with credentials provider (JWT strategy), configured in `src/lib/authOptions.ts`
- **Email:** Nodemailer (`src/lib/email.ts`)
- **Analytics:** Vercel Analytics
- **Animations:** Framer Motion

## Architecture

### Path alias
`@/*` maps to `./src/*`

### Key directories
- `src/app/` - Next.js App Router pages and API routes
- `src/app/api/` - API route handlers (admin, articles, auth, contact, cron)
- `src/app/admin/` - Admin dashboard (protected, requires NextAuth session)
- `src/app/components/` - Page-level components (public site)
- `src/app/admin/components/` - Admin dashboard components
- `src/components/ui/` - shadcn/ui primitives
- `src/lib/` - Shared utilities (DB connection, auth, email, alerts)
- `src/models/` - Mongoose models (Article, BlockedIP, Contact, CronJob, User)

### Public pages
- `/` - Landing page (Navbar + HomePage + Footer)
- `/artiklar` - Article listing
- `/artiklar/[slug]` - Individual article
- `/kontakta` - Contact page
- `/integritetspolicy` - Privacy policy
- `/user-agreement` - Terms of service
- `/login` - Login page
- `/blocked` - Blocked IP page

### Admin pages
- `/admin` - Dashboard overview
- `/admin/messages` - Contact form messages
- `/admin/admin-profiles` - Admin user management
- `/admin/articles` - Article CRUD
- `/admin/cron-jobs` - AI article generation scheduling
- `/admin/security` - Blocked IPs management

### Authentication flow
- NextAuth configured in `src/lib/authOptions.ts`, route at `src/app/api/auth/[...nextauth]/route.ts`
- `src/lib/auth.ts` exports `requireAuth()` helper used by admin API routes
- Login page at `/login`, admin at `/admin`

### Security middleware
`src/middleware.ts` implements IP-based rate limiting and auto-blocking for unauthenticated users hitting sensitive paths (`/api/*`, `/admin/*`). Authenticated users bypass all security checks.

### Environment variables
Required in `.env.local`: `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `MONGODB_URI`, `MONGODB_URI_one`, `NEXT_PUBLIC_BASE_URL`, `INTERNAL_API_SECRET`, plus email keys.

## Conventions

- Swedish language used throughout UI text and route slugs (e.g., `/artiklar`, `/kontakta`)
- ESLint extends `next/core-web-vitals` and `next/typescript`; `no-explicit-any` is warn-level, unused vars with `_` prefix are allowed
- Two separate MongoDB connections: Mongoose (`MONGODB_URI_one`) for models, raw MongoClient (`MONGODB_URI`) for auth
