import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import type { CharacterId } from '../data/characters';
import { CLOCK_PREVIEWS, getRoutineAnchors, getSandboxClock, getSchedulePeriod, getWeatherFallback, interpretLiveWeather, TOKYO_WEATHER, WEATHER_PRESETS, type ClockMode, type SandboxWeather, type WeatherType } from '../data/sandboxData';
import { BaseDioramaView } from './sandbox/BaseDioramaView';
import { TokyoOverworldView } from './sandbox/TokyoOverworldView';
import { formatMinute, isRoomId, jstCalendar, jstClock, ROOMS, tokyoMinute, type RoomId, type SandboxProps } from './sandbox/model';
import '../styles/sandbox.css';

function useTokyoWeather() {
  const [weather, setWeather] = useState<SandboxWeather>();
  useEffect(() => {
    const controller = new AbortController();
    async function observe() {
      try {
        const response = await fetch(TOKYO_WEATHER.endpoint, { signal: controller.signal });
        if (!response.ok) return;
        const reading = (await response.json()).current_weather;
        if (typeof reading?.weathercode === 'number' && typeof reading?.temperature === 'number') {
          setWeather(interpretLiveWeather(reading));
        }
      } catch {
        // Keep using the built-in Tokyo weather preset if the service is unavailable.
      }
    }
    void observe();
    const timer = window.setInterval(observe, 15 * 60_000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, []);
  return weather;
}

export default function Sandbox(props: SandboxProps) {
  const [params] = useSearchParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [mode, setMode] = useState<ClockMode>('realtime');
  const [previewMinute, setPreviewMinute] = useState<number | null>(null);
  const [weatherChoice, setWeatherChoice] = useState<WeatherType | 'auto'>('auto');
  const liveWeather = useTokyoWeather();
  const currentClock = getSandboxClock(props.now, mode);
  const realMinute = tokyoMinute(props.now);
  const minute = previewMinute ?? (mode === 'realtime' ? realMinute : CLOCK_PREVIEWS[mode].minuteOfDay);
  const previewDay = mode === 'realtime' ? currentClock.dayType : mode === 'weekend_live' ? 'weekend' : 'weekday';
  const period = previewMinute !== null ? getSchedulePeriod(previewDay, minute / 60) : null;
  const scenario = period?.scenario ?? currentClock.scenario;
  const preview = mode !== 'realtime' || previewMinute !== null;
  const routines = useMemo(() => getRoutineAnchors(scenario), [scenario]);
  const observation = { minute, realMinute, scenario, preview, routines, scrubbing: previewMinute !== null,
    clockLabel: period ? formatMinute(minute) + ' JST · ' + period.label : currentClock.displayText };
  const roomParam = params.get('room');
  const room: RoomId = isRoomId(roomParam) ? roomParam : 'ring';
  const weather = weatherChoice === 'auto'
    ? (preview ? undefined : liveWeather) ?? getWeatherFallback(minute / 60)
    : { type: weatherChoice, ...WEATHER_PRESETS[weatherChoice] };

  function selectClock(value: ClockMode) {
    setPreviewMinute(null);
    setMode(value);
  }

  function enterRoom(id: RoomId) {
    navigate({ pathname: '/', search: new URLSearchParams({ room: id }).toString() });
  }

  function openMap(id: RoomId, member?: CharacterId) {
    navigate({ pathname: '/map', search: new URLSearchParams({
      room: id, ...(member ? { member } : id === 'ring' ? {} : { landmark: ROOMS[id].landmark }),
    }).toString() });
  }

  const shared = { ...props, observation, weather, clock: jstClock(props.now), calendar: jstCalendar(props.now) };
  const clockControls = { clockMode: mode, onClockMode: selectClock, onPreviewMinute: setPreviewMinute };
  return pathname === '/map' || params.get('view') === 'map' || params.get('mode') === 'map'
    ? <TokyoOverworldView {...shared} {...clockControls} key={params.toString()} initialMember={params.get('member')}
        initialLandmark={params.get('landmark')}
        room={room} enterRoom={enterRoom} weatherChoice={weatherChoice} onWeatherChoice={setWeatherChoice} />
    : <BaseDioramaView {...shared} {...clockControls} room={room} enterRoom={enterRoom} openMap={openMap} />;
}
