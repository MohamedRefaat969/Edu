import { cn } from "@/lib/utils";

interface CalendarDay {
  date: number;
  isCurrentMonth: boolean;
  isToday?: boolean;
  hasEvent?: boolean;
  eventColor?: string;
}

const daysOfWeek = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

const TODAY = new Date();

const generateCalendarDays = (): CalendarDay[] => {
  const days: CalendarDay[] = [];
  const todayDate = TODAY.getDate();

  for (let i = 1; i <= 31; i++) {
    const day: CalendarDay = {
      date: i,
      isCurrentMonth: true,
    };

    if (i === todayDate) {
      day.isToday = true;
      day.eventColor = "hsl(217, 91%, 60%)";
    }

    if ([1, 5, 6, 7, 9, 10, 11, 16].includes(i) && i !== todayDate) day.eventColor = "hsl(0, 0%, 70%)";
    if (i === 13 && i !== todayDate) day.eventColor = "hsl(330, 81%, 60%)";
    if (i === 18 && i !== todayDate) day.eventColor = "hsl(160, 84%, 39%)";
    if (i === 23 && i !== todayDate) day.eventColor = "hsl(25, 95%, 53%)";

    days.push(day);
  }

  return days;
};

const MONTH_NAMES = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];

export function TeacherCleander() {
  const calendarDays = generateCalendarDays();

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-foreground">Sessions</h2>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{MONTH_NAMES[TODAY.getMonth()]} {TODAY.getFullYear()}</span>
          <svg
            className="w-4 h-4 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 mb-3">
        {daysOfWeek.map((day) => (
          <div
            key={day}
            className="text-center text-xs font-medium text-muted-foreground"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-2">
        {calendarDays.map((day, index) => (
          <button
            key={index}
            className={cn(
              "aspect-square rounded-lg text-sm font-medium transition-all relative",
              day.isToday
                ? "bg-primary text-white scale-110"
                : day.eventColor
                ? "text-foreground hover:bg-secondary"
                : "text-muted-foreground hover:bg-secondary"
            )}
          >
            {day.date}
            {day.eventColor && !day.isToday && (
              <div
                className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                style={{ backgroundColor: day.eventColor }}
              />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
