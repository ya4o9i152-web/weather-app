export interface CurrentWeather {
  city: string;
  country: string;
  lat: number;
  lon: number;
  temp: number;
  feelsLike: number;
  humidity: number;
  description: string;
  icon: string;
  windSpeed: number;
  visibility: number;
  dt: number;
}

export interface HourlyForecast {
  dt: number;
  time: string;
  temp: number;
  description: string;
  icon: string;
  humidity: number;
  precipProbability: number;
}

export interface DailyForecast {
  date: string;
  dayLabel: string;
  tempMax: number;
  tempMin: number;
  humidity: number;
  description: string;
  icon: string;
  precipProbability: number;
  hourly: HourlyForecast[];
}

export interface WeatherData {
  current: CurrentWeather;
  forecast: DailyForecast[];
}
