# WebbApp Mall

En svenskspråkig Next.js-mall med admin-panel, artikelhantering, kontaktformulär och säkerhetsmiddleware. Klar att anpassa för din egen webbapp.

## Tech Stack

- **Framework:** Next.js 15 (App Router, React 19, TypeScript)
- **Styling:** Tailwind CSS v4, Framer Motion
- **UI:** shadcn/ui (Radix primitives, Lucide icons)
- **Databas:** MongoDB (Mongoose + raw MongoClient)
- **Auth:** NextAuth v4 (credentials, JWT)
- **Email:** Nodemailer

## Kom igång

### 1. Installera beroenden

```bash
npm install
```

### 2. Konfigurera miljövariabler

Kopiera exempelfilen och fyll i dina värden:

```bash
cp .env.example .env.local
```

De **obligatoriska** variablerna:

| Variabel | Beskrivning |
|---|---|
| `MONGODB_URI` | MongoDB connection string (används av NextAuth) |
| `MONGODB_URI_one` | MongoDB connection string (används av Mongoose-modeller) |
| `NEXTAUTH_URL` | Appens URL, t.ex. `http://localhost:3000` |
| `NEXTAUTH_SECRET` | Slumpmässig sträng för JWT-signering. Generera med: `openssl rand -base64 32` |
| `NEXT_PUBLIC_BASE_URL` | Publik URL (sitemap, robots.txt) |

Se `.env.example` för alla tillgängliga variabler (email, Discord, OpenAI, etc.).

### 3. Skapa admin-användare

Mallen inkluderar ett seed-script som skapar en admin-användare i databasen:

```bash
# Med standardvärden (admin@example.com / changeme123)
MONGODB_URI='mongodb://localhost:27017/myapp' npx tsx scripts/seed-admin.ts

# Med egna värden
MONGODB_URI='mongodb://localhost:27017/myapp' \
ADMIN_EMAIL='din@email.com' \
ADMIN_PASSWORD='ditt-lösenord' \
ADMIN_NAME='Ditt Namn' \
npx tsx scripts/seed-admin.ts
```

> **OBS:** Ändra lösenordet efter första inloggningen. Du kan ta bort `scripts/seed-admin.ts` efter att admin-användaren skapats.

### 4. Starta dev-servern

```bash
npm run dev
```

Öppna [http://localhost:3000](http://localhost:3000).

### 5. Logga in som admin

Gå till [http://localhost:3000/login](http://localhost:3000/login) och logga in med de uppgifter du skapade i steg 3.

Admin-panelen finns på [http://localhost:3000/admin](http://localhost:3000/admin).

## Projektstruktur

```
src/
├── app/
│   ├── page.tsx                 # Startsida
│   ├── components/              # Sidkomponenter (landing page, navbar, footer, etc.)
│   ├── admin/                   # Admin-dashboard (skyddad)
│   │   └── components/          # Admin-komponenter
│   ├── artiklar/                # Artikelsidor
│   ├── kontakta/                # Kontaktsida
│   ├── login/                   # Inloggningssida
│   └── api/                     # API-routes
│       ├── admin/               # Admin API (artiklar, cron, säkerhet)
│       ├── auth/                # NextAuth
│       └── contact/             # Kontaktformulär
├── components/ui/               # shadcn/ui primitives
├── lib/                         # Delade verktyg (DB, auth, email)
└── models/                      # Mongoose-modeller
```

## Anpassa mallen

### Landningssidan

Redigera komponenterna i `src/app/components/`:

- `HeroSection.tsx` — Huvudrubrik, beskrivning, CTA-knappar
- `HowItWorksSection.tsx` — Steg-för-steg process
- `WorkflowSection.tsx` — Arbetsflöde med animerad demo
- `FaqSection.tsx` — Vanliga frågor (accordion)
- `SocialProof.tsx` — Statistik-räknare
- `ContactForm.tsx` — Kontaktformulär

### Navbar

- `DynamicNavbar.tsx` — Glassmorphism-navbar på startsidan (flytande pills)
- `Navbar.tsx` — Standard-navbar på undersidor

### Branding

- Ändra "Min Webbapp" och "Tagline här" i `DynamicNavbar.tsx` och `Navbar.tsx`
- Byt favicon: ersätt `src/app/icon.svg`
- Byt logo: ersätt `public/logo_wolf.png`

## Scripts

| Kommando | Beskrivning |
|---|---|
| `npm run dev` | Starta dev-server (Turbopack, port 3000) |
| `npm run build` | Produktionsbygge |
| `npm run lint` | ESLint-kontroll |
| `npm start` | Starta produktionsserver |

## Deploy

Optimerad för **Vercel**:

1. Pusha till GitHub
2. Importera i Vercel
3. Lägg till miljövariabler i Vercel dashboard
4. Deploy

## Säkerhet

- IP-baserad rate limiting via middleware (`src/middleware.ts`)
- Automatisk blockering av misstänkta IP:n
- XSS-skydd i kontaktformuläret
- JWT-baserad autentisering
- Skyddade admin-routes
