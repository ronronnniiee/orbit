import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <span className="text-xl font-bold">Orbit</span>
          <nav className="flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild>
              <Link href="/signup">Get Started</Link>
            </Button>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="flex flex-1 flex-col items-center justify-center px-4 text-center">
        <div className="mx-auto max-w-3xl space-y-6">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Your adaptive workspace for learning
          </h1>
          <p className="mx-auto max-w-xl text-lg text-muted-foreground">
            Orbit adapts to your context -- whether you are working solo, in a group, or
            within an organization. Notes, tasks, and calendar all in one place.
          </p>
          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" asChild>
              <Link href="/signup">Get Started Free</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section className="border-t bg-muted/50 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="mb-12 text-center text-2xl font-bold">
            Everything you need to stay organized
          </h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <FeatureCard
              title="Smart Workspaces"
              description="Create personal, group, or organization workspaces that adapt their features to your needs."
            />
            <FeatureCard
              title="Rich Documents"
              description="Write notes with a powerful editor supporting headings, lists, code blocks, and checklists."
            />
            <FeatureCard
              title="Task Management"
              description="Track tasks with priorities, due dates, and status. View as a list or Kanban board."
            />
            <FeatureCard
              title="Calendar View"
              description="See all your upcoming deadlines and tasks at a glance on a monthly calendar."
            />
            <FeatureCard
              title="Dashboard"
              description="Get a quick overview of your workspaces, recent documents, and upcoming tasks."
            />
            <FeatureCard
              title="Context Adaptive"
              description="The interface adapts based on whether you are working alone, in a team, or across an organization."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} Orbit. Built for students, by students.</p>
      </footer>
    </div>
  );
}

function FeatureCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-lg border bg-card p-6 shadow-sm">
      <h3 className="mb-2 font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
