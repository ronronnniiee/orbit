import { FileText, CheckSquare, Calendar } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

const pillars = [
  {
    icon: FileText,
    title: "Notes & Documents",
    description:
      "Write and organize your notes with a powerful editor. Support for headings, lists, code blocks, and rich formatting to capture every idea.",
  },
  {
    icon: CheckSquare,
    title: "Task Management",
    description:
      "Track assignments, set priorities, and manage deadlines. View your tasks as lists or Kanban boards to stay on top of everything.",
  },
  {
    icon: Calendar,
    title: "Calendar",
    description:
      "See all your deadlines, meetings, and events at a glance. Plan your week and never miss an important date again.",
  },
];

export function WhatIsOrbit() {
  return (
    <section id="what-is-orbit" className="py-20 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            What is Orbit?
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Orbit is an adaptive workspace that brings together everything students need to
            succeed. One platform for your notes, tasks, and schedule - designed to adapt to
            how you work.
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {pillars.map((pillar) => (
            <Card key={pillar.title} className="border-0 shadow-none bg-muted/50">
              <CardHeader>
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <pillar.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">{pillar.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  {pillar.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
