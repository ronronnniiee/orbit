import { Card, CardContent } from "@/components/ui/card";

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Computer Science, Stanford",
    initials: "SC",
    color: "bg-blue-100 text-blue-700",
    quote:
      "Orbit changed how I manage my coursework. Having notes, tasks, and deadlines in one place means I never miss an assignment.",
  },
  {
    name: "Marcus Johnson",
    role: "Pre-Med, UCLA",
    initials: "MJ",
    color: "bg-green-100 text-green-700",
    quote:
      "As a pre-med student with a packed schedule, Orbit helps me stay sane. The calendar view is a lifesaver during finals week.",
  },
  {
    name: "Emily Rodriguez",
    role: "Business, NYU",
    initials: "ER",
    color: "bg-purple-100 text-purple-700",
    quote:
      "Our student org uses Orbit to coordinate events and delegate tasks. It's like having a project manager built into our workflow.",
  },
  {
    name: "Alex Kim",
    role: "Engineering, MIT",
    initials: "AK",
    color: "bg-orange-100 text-orange-700",
    quote:
      "The context-adaptive UI is genius. When I switch from solo study to group project mode, the interface just adapts. Brilliant.",
  },
  {
    name: "Priya Patel",
    role: "Psychology, UC Berkeley",
    initials: "PP",
    color: "bg-pink-100 text-pink-700",
    quote:
      "I love how clean and distraction-free Orbit is. It helps me focus on what matters without overwhelming me with features.",
  },
  {
    name: "David Thompson",
    role: "Literature, Columbia",
    initials: "DT",
    color: "bg-teal-100 text-teal-700",
    quote:
      "The rich document editor is perfect for research notes. I can organize my thesis research and track deadlines all in one app.",
  },
];

const stats = [
  { value: "10,000+", label: "Students (goal)" },
  { value: "500+", label: "Universities (goal)" },
  { value: "1M+", label: "Notes Created (goal)" },
  { value: "99.9%", label: "Uptime (target)" },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="border-t bg-muted/30 py-20 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Join our growing community
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            See what students are saying about Orbit and be part of the journey.
          </p>
        </div>

        {/* Stats Banner */}
        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="text-3xl font-bold tracking-tight sm:text-4xl">
                {stat.value}
              </div>
              <div className="mt-1 text-sm text-muted-foreground">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Testimonial Grid */}
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.name} className="border-0 shadow-sm">
              <CardContent className="p-6">
                <p className="text-sm text-muted-foreground leading-relaxed">
                  &ldquo;{testimonial.quote}&rdquo;
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold ${testimonial.color}`}
                  >
                    {testimonial.initials}
                  </div>
                  <div>
                    <div className="text-sm font-medium">{testimonial.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
