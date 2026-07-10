import {
  Layers,
  FileEdit,
  ListTodo,
  CalendarDays,
  LayoutDashboard,
  Sparkles,
} from "lucide-react";

const benefits = [
  {
    icon: Layers,
    title: "Smart Workspaces",
    description:
      "Workspaces that adapt to your context - personal, group, or organization - each with the right tools for the job.",
  },
  {
    icon: FileEdit,
    title: "Rich Documents",
    description:
      "A powerful editor with headings, lists, code blocks, checklists, and more. Everything you need to capture your ideas.",
  },
  {
    icon: ListTodo,
    title: "Task Management",
    description:
      "Track tasks with priorities, due dates, and status. View as a list or Kanban board to match your workflow.",
  },
  {
    icon: CalendarDays,
    title: "Calendar View",
    description:
      "See all your upcoming deadlines and tasks at a glance on a monthly calendar. Never miss a due date.",
  },
  {
    icon: LayoutDashboard,
    title: "Dashboard",
    description:
      "Get a quick overview of your workspaces, recent documents, and upcoming tasks all in one place.",
  },
  {
    icon: Sparkles,
    title: "Context Adaptive UI",
    description:
      "The interface intelligently adapts based on whether you are working alone, in a team, or across an organization.",
  },
];

export function Benefits() {
  return (
    <section id="features" className="py-20 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to succeed
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Orbit comes packed with features designed to help students stay organized,
            focused, and productive.
          </p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {benefits.map((benefit) => (
            <div
              key={benefit.title}
              className="group rounded-xl border bg-card p-6 transition-colors hover:bg-muted/50"
            >
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/20">
                <benefit.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="mb-2 font-semibold text-lg">{benefit.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {benefit.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
