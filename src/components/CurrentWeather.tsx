import type { CurrentWeather as CurrentWeatherType } from '@/types/weather';

interface Props {
  data: CurrentWeatherType;
}

export default function CurrentWeather({ data }: Props) {
  const time = new Date(data.dt * 1000).toLocaleTimeString('ja-JP', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="text-white text-center">
      <p className="text-lg font-medium opacity-80">
        {data.city}, {data.country}
      </p>
      <p className="text-xs opacity-60 mt-0.5">更新: {time}</p>

      <div className="flex items-center justify-center gap-2 mt-2">
        <img
          src={`https://openweathermap.org/img/wn/${data.icon}@2x.png`}
          alt={data.description}
          width={80}
          height={80}
          className="drop-shadow"
        />
        <span className="text-8xl font-thin">{data.temp}°</span>
      </div>

      <p className="text-xl capitalize mt-1 opacity-90">{data.description}</p>
      <p className="text-sm opacity-70 mt-1">体感温度 {data.feelsLike}°C</p>

      <div className="flex justify-center gap-6 mt-5 flex-wrap">
        <Stat icon="💧" label="湿度" value={`${data.humidity}%`} />
        <Stat icon="💨" label="風速" value={`${data.windSpeed} km/h`} />
        <Stat icon="👁" label="視程" value={`${data.visibility} km`} />
      </div>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-xl">{icon}</span>
      <span className="text-xs opacity-70">{label}</span>
      <span className="text-sm font-semibold">{value}</span>
    </div>
  );
}
