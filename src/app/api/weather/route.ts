import { NextRequest } from 'next/server';

const API_KEY = process.env.OPENWEATHERMAP_API_KEY;
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export async function GET(request: NextRequest) {
  if (!API_KEY) {
    return Response.json({ error: 'API key not configured' }, { status: 500 });
  }

  const { searchParams } = request.nextUrl;
  const city = searchParams.get('city');
  const lat = searchParams.get('lat');
  const lon = searchParams.get('lon');

  let locationQuery: string;

  if (city) {
    locationQuery = `q=${encodeURIComponent(city)}`;
  } else if (lat && lon) {
    locationQuery = `lat=${lat}&lon=${lon}`;
  } else {
    return Response.json({ error: '都市名または座標が必要です' }, { status: 400 });
  }

  const commonParams = `&appid=${API_KEY}&units=metric&lang=ja`;

  try {
    const [currentRes, forecastRes] = await Promise.all([
      fetch(`${BASE_URL}/weather?${locationQuery}${commonParams}`, { cache: 'no-store' }),
      fetch(`${BASE_URL}/forecast?${locationQuery}${commonParams}`, { cache: 'no-store' }),
    ]);

    if (!currentRes.ok) {
      const errorData = await currentRes.json().catch(() => ({}));
      return Response.json(
        { error: errorData.message || '都市が見つかりませんでした' },
        { status: currentRes.status }
      );
    }

    const [currentData, forecastData] = await Promise.all([
      currentRes.json(),
      forecastRes.json(),
    ]);

    const current = {
      city: currentData.name,
      country: currentData.sys.country,
      lat: currentData.coord.lat,
      lon: currentData.coord.lon,
      temp: Math.round(currentData.main.temp),
      feelsLike: Math.round(currentData.main.feels_like),
      humidity: currentData.main.humidity,
      description: currentData.weather[0].description,
      icon: currentData.weather[0].icon,
      windSpeed: Math.round(currentData.wind.speed * 3.6),
      visibility: Math.round((currentData.visibility ?? 10000) / 1000),
      dt: currentData.dt,
    };

    // Group forecast items by local date using city timezone offset
    const tzOffset = forecastData.city?.timezone ?? 0; // seconds from UTC
    const dayLabels = ['日', '月', '火', '水', '木', '金', '土'];
    const dailyMap = new Map<string, typeof forecastData.list>();

    for (const item of forecastData.list) {
      const localMs = (item.dt + tzOffset) * 1000;
      const d = new Date(localMs);
      const dateKey = [
        d.getUTCFullYear(),
        String(d.getUTCMonth() + 1).padStart(2, '0'),
        String(d.getUTCDate()).padStart(2, '0'),
      ].join('-');

      if (!dailyMap.has(dateKey)) dailyMap.set(dateKey, []);
      dailyMap.get(dateKey)!.push({ ...item, _localMs: localMs });
    }

    const forecast = Array.from(dailyMap.entries())
      .slice(0, 5)
      .map(([dateStr, items]) => {
        const temps = items.map((i: { main: { temp: number } }) => i.main.temp);
        const maxPop = Math.max(...items.map((i: { pop?: number }) => i.pop ?? 0));

        // Representative item closest to noon local time
        const noonItem = items.reduce(
          (
            best: { _localMs: number; [key: string]: unknown },
            item: { _localMs: number; [key: string]: unknown }
          ) => {
            const bHour = new Date(best._localMs).getUTCHours();
            const iHour = new Date(item._localMs).getUTCHours();
            return Math.abs(iHour - 12) < Math.abs(bHour - 12) ? item : best;
          }
        );

        const firstLocalDate = new Date(items[0]._localMs);

        return {
          date: dateStr,
          dayLabel: dayLabels[firstLocalDate.getUTCDay()],
          tempMax: Math.round(Math.max(...temps)),
          tempMin: Math.round(Math.min(...temps)),
          humidity: Math.round(
            items.reduce((s: number, i: { main: { humidity: number } }) => s + i.main.humidity, 0) /
              items.length
          ),
          description: (noonItem as { weather: { description: string }[] }).weather[0].description,
          icon: (noonItem as { weather: { icon: string }[] }).weather[0].icon,
          precipProbability: Math.round(maxPop * 100),
          hourly: items.map((item: {
            _localMs: number;
            dt: number;
            main: { temp: number; humidity: number };
            weather: { description: string; icon: string }[];
            pop?: number;
          }) => {
            const d = new Date(item._localMs);
            return {
              dt: item.dt,
              time: `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`,
              temp: Math.round(item.main.temp),
              description: item.weather[0].description,
              icon: item.weather[0].icon,
              humidity: item.main.humidity,
              precipProbability: Math.round((item.pop ?? 0) * 100),
            };
          }),
        };
      });

    return Response.json({ current, forecast });
  } catch {
    return Response.json({ error: 'データの取得に失敗しました' }, { status: 500 });
  }
}
