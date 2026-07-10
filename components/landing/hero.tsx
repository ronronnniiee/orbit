import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 sm:pb-32">
      {/* Abstract gradient background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-1/4 left-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute top-1/3 right-1/4 h-[400px] w-[400px] rounded-full bg-primary/3 blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          {/* Badge */}
          <div className="mb-6 flex justify-center animate-fade-in-up">
            <Badge variant="secondary" className="px-4 py-1.5 text-sm font-medium">
              Built for students, by students
            </Badge>
          </div>

          {/* Headline */}
          <h1 className="animate-fade-in-up text-5xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Your adaptive workspace
            <br />
            <span className="text-muted-foreground">for learning</span>
          </h1>

          {/* Subheadline */}
          <p className="mx-auto mt-6 max-w-2xl animate-fade-in-up text-lg text-muted-foreground sm:text-xl">
            Orbit adapts to your context - whether you are working solo, in a group, or
            within an organization. Notes, tasks, and calendar unified in one beautiful workspace.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-col items-center justify-center gap-4 animate-fade-in-up sm:flex-row">
            <Button size="lg" asChild className="h-12 px-8 text-base">
              <Link href="/signup">Get Started Free</Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="h-12 px-8 text-base">
              <a href="#features">See how it works</a>
            </Button>
          </div>

          {/* Visual element - abstract workspace mockup */}
          <div className="relative mt-16 animate-fade-in-up" aria-hidden="true">
            <div className="mx-auto max-w-3xl rounded-xl border bg-card p-2 shadow-2xl">
              <div className="rounded-lg bg-muted/50 p-8">
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-3 w-3 rounded-full bg-destructive/60" />
                  <div className="h-3 w-3 rounded-full bg-yellow-400/60" />
                  <div className="h-3 w-3 rounded-full bg-green-400/60" />
                </div>
                <div className="space-y-3">
                  <div className="h-4 w-3/4 rounded bg-muted" />
                  <div className="h-4 w-1/2 rounded bg-muted" />
                  <div className="h-4 w-5/6 rounded bg-muted" />
                  <div className="mt-6 grid grid-cols-3 gap-3">
                    <div className="h-20 rounded-lg bg-muted" />
                    <div className="h-20 rounded-lg bg-muted" />
                    <div className="h-20 rounded-lg bg-muted" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
