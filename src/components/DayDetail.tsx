import type { DailyForecast } from '@/types/weather';

interface Props {
  day: DailyForecast;
}

export default function DayDetail({ day }: Props) {
  const dateLabel = new Date(day.date + 'T12:00:00Z').toLocaleDateString('ja-JP', {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  return (
    <div className="bg-white/10 backdrop-blur rounded-2xl border border-white/20 p-4 w-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-white font-semibold">{dateLabel}</h3>
          <p className="text-white/70 text-sm capitalize">{day.description}</p>
        </div>
        <div className="text-right text-white">
          <span className="text-2xl font-semibold">{day.tempMax}°</span>
          <span className="text-white/50 text-lg"> / {day.tempMin}°</span>
        </div>
      </div>

      <div className="flex gap-4 text-white/70 text-sm mb-4 flex-wrap">
        <span>💧 湿度 {day.humidity}%</span>
        <span>☔ 降水確率 {day.precipProbability}%</span>
      </div>

      {day.hourly.length > 0 && (
        <div className="overflow-x-auto">
          <div className="flex gap-3 min-w-max">
            {day.hourly.map((h) => (
              <div
                key={h.dt}
                className="flex flex-col items-center gap-1 bg-white/10 rounded-xl px-3 py-2 min-w-[64px]"
              >
                <span className="text-white/60 text-xs">{h.time}</span>
                <img
                  src={`https://openweathermap.org/img/wn/${h.icon}.png`}
                  alt={h.description}
                  width={36}
                  height={36}
                />
                <span className="text-white text-sm font-medium">{h.temp}°</span>
                <span className="text-blue-200 text-xs">
                  {h.precipProbability > 0 ? `${h.precipProbability}%` : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
