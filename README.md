# Orbit

A workspace platform for students built with Next.js 16, React 19, Prisma, and Auth.js v5. Supports personal, group, and organization workspaces with rich text documents, task management (Kanban/List views), and a calendar.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **Database:** PostgreSQL (Supabase) via Prisma ORM
- **Authentication:** Auth.js v5 (credentials provider)
- **Editor:** Tiptap (rich text)
- **UI Components:** shadcn/ui + Radix UI

## Local Development

### Prerequisites

- Node.js 22+
- A PostgreSQL database (recommended: [Supabase](https://supabase.com) free tier, or a local PostgreSQL instance)

### Setup

1. Clone the repository:

```bash
git clone https://github.com/ronronnniiee/orbit.git
cd orbit
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

4. Update `.env` with your Supabase connection strings and auth secret:

```env
DATABASE_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[project-ref]:[password]@aws-0-[region].pooler.supabase.com:5432/postgres"
AUTH_SECRET="generate-a-secret-with-openssl-rand-base64-32"
AUTH_TRUST_HOST=true
```

To generate an auth secret:

```bash
openssl rand -base64 32
```

5. Push the database schema:

```bash
npx prisma db push
```

6. Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment on Vercel

### 1. Create a Supabase Project

- Go to [supabase.com](https://supabase.com) and create a free account
- Create a new project (choose a region close to your Vercel deployment)
- Wait for the project to finish provisioning

### 2. Get Your Database Connection Strings

- Go to **Project Settings > Database > Connection string**
- Copy the **URI** tab connection string
- For the pooled URL (DATABASE_URL): Use **Transaction** mode, port `6543`, append `?pgbouncer=true`
- For the direct URL (DIRECT_URL): Use **Session** mode, port `5432`
- Replace `[YOUR-PASSWORD]` with the password you set when creating the project

### 3. Set Environment Variables in Vercel

In your Vercel project > Settings > Environment Variables, add:

- `DATABASE_URL` - the pooled connection string (port 6543, with `?pgbouncer=true`)
- `DIRECT_URL` - the direct connection string (port 5432)
- `AUTH_SECRET` - generate with `openssl rand -base64 32`
- `AUTH_TRUST_HOST` - set to `true`

### 4. Push the Database Schema

```bash
npx prisma db push
```

### 5. Deploy

Connect your GitHub repo to Vercel and deploy. The build script already handles `prisma generate`.

### Local Development

- Copy `.env.example` to `.env`
- Fill in your Supabase connection strings (you can use the same project or create a separate dev project)
- Run `npx prisma db push` to create tables
- Run `npm run dev`

### Build Configuration

The build script automatically generates the Prisma client before building:

```json
"build": "prisma generate && next build"
```

A `postinstall` script also ensures the Prisma client is generated after `npm install`:

```json
"postinstall": "prisma generate"
```

## Project Structure

```
orbit/
├── app/                    # Next.js App Router pages and layouts
│   ├── (auth)/            # Authentication pages (login, signup)
│   ├── (dashboard)/       # Protected dashboard pages
│   └── api/               # API routes
├── components/            # Shared UI components
├── lib/                   # Utilities (auth config, prisma client, etc.)
├── prisma/                # Prisma schema and migrations
└── public/                # Static assets
```

## License

Private project.
