'use client';

import { useState, useEffect, useCallback } from 'react';
import type { WeatherData } from '@/types/weather';
import CitySearch from './CitySearch';
import CurrentWeather from './CurrentWeather';
import ForecastCalendar from './ForecastCalendar';
import DayDetail from './DayDetail';

// Map weather icon codes to gradient backgrounds
function getBgGradient(icon: string): string {
  const code = icon.slice(0, 2);
  const isNight = icon.endsWith('n');

  if (isNight) return 'from-slate-800 via-blue-950 to-gray-900';

  switch (code) {
    case '01': return 'from-sky-400 via-blue-500 to-blue-600';
    case '02': return 'from-sky-500 via-blue-500 to-blue-700';
    case '03':
    case '04': return 'from-slate-500 via-gray-600 to-slate-700';
    case '09':
    case '10': return 'from-slate-600 via-blue-800 to-slate-900';
    case '11': return 'from-slate-700 via-gray-800 to-zinc-900';
    case '13': return 'from-sky-200 via-blue-300 to-slate-400';
    default:   return 'from-sky-400 via-blue-500 to-blue-700';
  }
}

export default function WeatherApp() {
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');

  const fetchWeather = useCallback(async (params: Record<string, string>) => {
    setLoading(true);
    setError(null);

    try {
      const qs = new URLSearchParams(params).toString();
      const res = await fetch(`/api/weather?${qs}`);
      const json = await res.json();

      if (!res.ok) {
        setError(json.error ?? '取得に失敗しました');
        return;
      }

      setData(json);
      setSelectedDate(json.forecast[0]?.date ?? '');
    } catch {
      setError('ネットワークエラーが発生しました');
    } finally {
      setLoading(false);
    }
  }, []);

  // Default: Tokyo on first load
  useEffect(() => {
    fetchWeather({ city: 'Tokyo' });
  }, [fetchWeather]);

  function handleSearch(city: string) {
    fetchWeather({ city });
  }

  function handleGeolocate() {
    if (!navigator.geolocation) {
      setError('このブラウザは位置情報に対応していません');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        fetchWeather({
          lat: String(pos.coords.latitude),
          lon: String(pos.coords.longitude),
        });
      },
      () => setError('位置情報の取得に失敗しました')
    );
  }

  const bgGradient = data ? getBgGradient(data.current.icon) : 'from-sky-400 via-blue-500 to-blue-700';
  const selectedDay = data?.forecast.find((d) => d.date === selectedDate);

  return (
    <div className={`min-h-screen bg-gradient-to-br ${bgGradient} transition-all duration-700 ease-in-out`}>
      <div className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">

        {/* Search */}
        <CitySearch onSearch={handleSearch} onGeolocate={handleGeolocate} loading={loading} />

        {/* Loading */}
        {loading && (
          <div className="text-white text-center py-8">
            <div className="inline-block w-10 h-10 border-4 border-white/30 border-t-white rounded-full animate-spin mb-3" />
            <p className="opacity-70">データを取得中...</p>
          </div>
        )}

        {/* Error */}
        {error && !loading && (
          <div className="bg-red-500/30 backdrop-blur border border-red-400/40 rounded-2xl p-4 text-white text-center">
            <p className="font-medium">エラー</p>
            <p className="text-sm opacity-80 mt-1">{error}</p>
          </div>
        )}

        {/* Weather content */}
        {data && !loading && (
          <>
            {/* Current weather */}
            <div className="bg-white/10 backdrop-blur-sm rounded-3xl border border-white/20 p-6 shadow-xl">
              <CurrentWeather data={data.current} />
            </div>

            {/* Forecast calendar */}
            {data.forecast.length > 0 && (
              <ForecastCalendar
                forecast={data.forecast}
                selectedDate={selectedDate}
                onSelect={setSelectedDate}
              />
            )}

            {/* Selected day detail */}
            {selectedDay && <DayDetail day={selectedDay} />}
          </>
        )}
      </div>
    </div>
  );
}
