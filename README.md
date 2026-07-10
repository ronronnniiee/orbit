# Orbit

A workspace platform for students built with Next.js 16, React 19, Prisma, and Auth.js v5. Supports personal, group, and organization workspaces with rich text documents, task management (Kanban/List views), and a calendar.

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **Database:** PostgreSQL (Neon) via Prisma ORM
- **Authentication:** Auth.js v5 (credentials provider)
- **Editor:** Tiptap (rich text)
- **UI Components:** shadcn/ui + Radix UI

## Local Development

### Prerequisites

- Node.js 22+
- A PostgreSQL database (recommended: [Neon](https://neon.tech) free tier, or a local PostgreSQL instance)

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

4. Update `.env` with your database connection string and auth secret:

```env
DATABASE_URL="postgresql://user:password@host/dbname?sslmode=require"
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

### 1. Set Up a Neon Database

1. Create a free account at [neon.tech](https://neon.tech)
2. Create a new project and database
3. Copy the connection string (it looks like `postgresql://user:pass@ep-xxx.region.aws.neon.tech/dbname?sslmode=require`)

### 2. Deploy to Vercel

1. Push your code to GitHub
2. Import the repository on [Vercel](https://vercel.com/new)
3. Add the following environment variables in Vercel's project settings:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | Your Neon PostgreSQL connection string |
| `AUTH_SECRET` | A random secret (use `openssl rand -base64 32`) |
| `AUTH_TRUST_HOST` | `true` |

4. Deploy the project

### 3. Initialize the Database

After the first deployment, run the Prisma migration against your Neon database:

```bash
DATABASE_URL="your-neon-connection-string" npx prisma db push
```

Or use the Neon dashboard SQL editor to run the generated SQL from `npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma --script`.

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
