'use client';

import type { DailyForecast } from '@/types/weather';

interface Props {
  forecast: DailyForecast[];
  selectedDate: string;
  onSelect: (date: string) => void;
}

export default function ForecastCalendar({ forecast, selectedDate, onSelect }: Props) {
  return (
    <div className="w-full">
      <h2 className="text-white/70 text-sm font-medium mb-3 text-center tracking-widest uppercase">
        週間予報
      </h2>
      <div className="flex gap-2 overflow-x-auto pb-1 justify-center">
        {forecast.map((day) => {
          const isSelected = day.date === selectedDate;
          const isToday = day.date === forecast[0].date;

          return (
            <button
              key={day.date}
              onClick={() => onSelect(day.date)}
              className={`flex-shrink-0 flex flex-col items-center gap-1 px-3 py-3 rounded-xl border transition ${
                isSelected
                  ? 'bg-white/30 border-white/60 shadow-lg'
                  : 'bg-white/10 border-white/20 hover:bg-white/20'
              }`}
            >
              <span className="text-xs text-white/70 font-medium">
                {isToday ? '今日' : day.dayLabel}
              </span>
              <img
                src={`https://openweathermap.org/img/wn/${day.icon}.png`}
                alt={day.description}
                width={40}
                height={40}
              />
              <span className="text-white text-sm font-semibold">{day.tempMax}°</span>
              <span className="text-white/60 text-xs">{day.tempMin}°</span>
              <span className="text-blue-200 text-xs">
                {day.precipProbability > 0 ? `${day.precipProbability}%` : '—'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
