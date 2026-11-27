import { TimeOfDayId, WeatherKind, WEATHER_META } from '../scene/types';

export interface KoreaClockInfo {
  hour: number;
  minute: number;
  timeOfDay: TimeOfDayId;
  periodLabelKo: string;
  formattedTimeKo: string;
}

export interface KoreaWeatherInfo {
  kind: WeatherKind;
  labelKo: string;
  icon: string;
  tempC: number | null;
  windSpeedMs: number;
  precipitationMm: number;
  cloudCover: number;
  windFactor: number;
  isLive: boolean;
  cityKo: string;
  updatedAtKst: string;
}

export function mapKoreaHourToTimeOfDay(hour: number): {
  timeOfDay: TimeOfDayId;
  periodLabelKo: string;
} {
  if (hour >= 5 && hour < 9) {
    return { timeOfDay: 'morning', periodLabelKo: '아침' };
  }
  if (hour >= 9 && hour < 12) {
    return { timeOfDay: 'forenoon', periodLabelKo: '오전' };
  }
  if (hour >= 12 && hour < 15) {
    return { timeOfDay: 'noon', periodLabelKo: '낮' };
  }
  if (hour >= 15 && hour < 17) {
    return { timeOfDay: 'afternoon', periodLabelKo: '오후' };
  }
  if (hour >= 17 && hour < 20) {
    return { timeOfDay: 'evening', periodLabelKo: '저녁' };
  }
  return { timeOfDay: 'night', periodLabelKo: '밤' };
}

export function getKoreaClockInfo(now: Date = new Date()): KoreaClockInfo {
  let hour = 12;
  let minute = 0;

  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Seoul',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(now);

    const hPart = parts.find((p) => p.type === 'hour')?.value ?? '12';
    const mPart = parts.find((p) => p.type === 'minute')?.value ?? '0';
    hour = parseInt(hPart, 10) % 24;
    minute = parseInt(mPart, 10) % 60;
  } catch {
    // Fallback to UTC+9 math if Intl timeZone is unavailable
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60_000;
    const kst = new Date(utcMs + 9 * 3600_000);
    hour = kst.getHours();
    minute = kst.getMinutes();
  }

  const { timeOfDay, periodLabelKo } = mapKoreaHourToTimeOfDay(hour);
  const mm = String(minute).padStart(2, '0');
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  const ampm = hour < 12 ? '오전' : '오후';

  return {
    hour,
    minute,
    timeOfDay,
    periodLabelKo,
    formattedTimeKo: `${ampm} ${displayHour}:${mm}`,
  };
}

function classifyWmoWeather(
  code: number,
  rainMm: number,
  snowfallCm: number,
  precipMm: number,
  windSpeedMs: number,
  cloudCover: number,
): WeatherKind {
  // WMO snow codes: 71, 73, 75, 77, 85, 86
  if ([71, 73, 75, 77, 85, 86].includes(code) || snowfallCm > 0.02) {
    return 'snow';
  }
  // WMO drizzle / rain / showers / thunderstorm: 51..67, 80..82, 95..99
  if (
    (code >= 51 && code <= 67) ||
    (code >= 80 && code <= 82) ||
    (code >= 95 && code <= 99) ||
    rainMm > 0.05 ||
    (precipMm > 0.1 && snowfallCm === 0)
  ) {
    return 'rain';
  }
  // Noticeable brisk wind in Korea (>= 5.0 m/s)
  if (windSpeedMs >= 5.0) {
    return 'wind';
  }
  // Overcast / foggy / cloudy: 2, 3, 45, 48 or high cloud cover
  if ([2, 3, 45, 48].includes(code) || cloudCover >= 65) {
    return 'cloudy';
  }
  return 'clear';
}

export async function fetchKoreaLiveWeather(): Promise<KoreaWeatherInfo> {
  const clock = getKoreaClockInfo();
  const url =
    'https://api.open-meteo.com/v1/forecast?latitude=37.5665&longitude=126.9780&current=temperature_2m,precipitation,rain,snowfall,weather_code,wind_speed_10m,cloud_cover&wind_speed_unit=ms&timezone=Asia%2FSeoul';

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7000);
    const res = await fetch(url, { signal: controller.signal });
    window.clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      current?: {
        temperature_2m?: number;
        precipitation?: number;
        rain?: number;
        snowfall?: number;
        weather_code?: number;
        wind_speed_10m?: number;
        cloud_cover?: number;
      };
    };

    const cur = data.current;
    if (!cur) throw new Error('Missing current weather');

    const tempC = typeof cur.temperature_2m === 'number' ? Math.round(cur.temperature_2m) : null;
    const precipMm = typeof cur.precipitation === 'number' ? cur.precipitation : 0;
    const rainMm = typeof cur.rain === 'number' ? cur.rain : 0;
    const snowfallCm = typeof cur.snowfall === 'number' ? cur.snowfall : 0;
    const code = typeof cur.weather_code === 'number' ? cur.weather_code : 0;
    const windSpeedMs = typeof cur.wind_speed_10m === 'number' ? cur.wind_speed_10m : 1.5;
    const cloudCover = typeof cur.cloud_cover === 'number' ? cur.cloud_cover : 0;

    const kind = classifyWmoWeather(code, rainMm, snowfallCm, precipMm, windSpeedMs, cloudCover);
    const meta = WEATHER_META[kind];
    // Blend actual wind speed into cloth/bamboo windFactor so even light breezes or strong gales feel alive
    const dynamicWindFactor =
      kind === 'wind'
        ? Math.max(2.4, Math.min(3.4, windSpeedMs * 0.42))
        : Math.max(meta.windFactor, 0.8 + windSpeedMs * 0.2);

    return {
      kind,
      labelKo: meta.nameKo,
      icon: meta.icon,
      tempC,
      windSpeedMs,
      precipitationMm: precipMm,
      cloudCover,
      windFactor: dynamicWindFactor,
      isLive: true,
      cityKo: '서울',
      updatedAtKst: clock.formattedTimeKo,
    };
  } catch {
    const fallbackMeta = WEATHER_META.clear;
    return {
      kind: 'clear',
      labelKo: fallbackMeta.nameKo,
      icon: fallbackMeta.icon,
      tempC: null,
      windSpeedMs: 1.5,
      precipitationMm: 0,
      cloudCover: 15,
      windFactor: fallbackMeta.windFactor,
      isLive: false,
      cityKo: '서울',
      updatedAtKst: clock.formattedTimeKo,
    };
  }
}
