import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameDay, 
  isAfter,
  startOfToday
} from "date-fns";

interface CalendarProps {
  checkins: string[];
}

export default function Calendar({ checkins }: CalendarProps) {
  const today = startOfToday();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center px-1">
        <span className="text-sm font-medium uppercase tracking-widest text-[#5A5A40]">
          {format(today, "MMMM yyyy")}
        </span>
      </div>
      
      <div className="grid grid-cols-7 gap-2">
        {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
          <div key={`${day}-${i}`} className="text-center text-[10px] font-bold text-[#1a1a1a]/40">
            {day}
          </div>
        ))}
        
        {days.map((day) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const isVisited = checkins.includes(dateStr);
          const isPast = isAfter(today, day);
          const isToday = isSameDay(day, today);

          let bgColor = "bg-[#f5f2ed]";
          if (isVisited) bgColor = "bg-green-500 text-white";
          else if (isPast && !isVisited) bgColor = "bg-red-400 text-white";
          else if (isToday) bgColor = "border-2 border-[#5A5A40]";

          return (
            <div
              key={dateStr}
              className={`aspect-square flex items-center justify-center rounded-lg text-[10px] font-medium transition-colors ${bgColor}`}
            >
              {format(day, "d")}
            </div>
          );
        })}
      </div>
    </div>
  );
}
