import { User, Users, Building2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

const personas = [
  {
    icon: User,
    title: "Solo Learners",
    description:
      "Stay organized with a personal workspace tailored to your individual learning style. Track your progress, manage assignments, and keep all your notes in one place.",
  },
  {
    icon: Users,
    title: "Study Groups",
    description:
      "Collaborate with classmates in shared workspaces. Share notes, divide tasks, and coordinate group projects effortlessly with real-time updates.",
  },
  {
    icon: Building2,
    title: "Student Organizations",
    description:
      "Manage events, delegate tasks, and keep your entire organization aligned. From club meetings to campus-wide events, Orbit scales with your team.",
  },
];

export function WhoIsItFor() {
  return (
    <section id="who-its-for" className="border-t bg-muted/30 py-20 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Who is Orbit for?
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Whether you are studying alone, collaborating with peers, or leading a student
            organization, Orbit adapts to fit your needs.
          </p>
        </div>

        <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {personas.map((persona) => (
            <Card key={persona.title} className="relative overflow-hidden">
              <CardHeader>
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                  <persona.icon className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">{persona.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  {persona.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
