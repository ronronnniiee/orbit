"use client";

import * as React from "react";
import { MonthView, CalendarTask } from "@/components/calendar/month-view";
import { DayTasksPanel } from "@/components/calendar/day-tasks-panel";

interface CalendarPageClientProps {
  tasks: CalendarTask[];
}

export function CalendarPageClient({ tasks }: CalendarPageClientProps) {
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);
  const [currentMonth, setCurrentMonth] = React.useState(new Date());

  return (
    <div className="space-y-4">
      <MonthView
        tasks={tasks}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        currentMonth={currentMonth}
        onMonthChange={setCurrentMonth}
      />
      <DayTasksPanel selectedDate={selectedDate} tasks={tasks} />
    </div>
  );
}
