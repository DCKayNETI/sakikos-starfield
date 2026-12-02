import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ChevronLeft, Clock3, Compass, DoorOpen, LocateFixed, MapPinned, Menu, Minus, Plus, Search, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
import { CHARACTER_ROSTER, type Character, type CharacterId } from '../../data/characters';
import { BAND_FILTERS, createSandboxParticles, EXTENDED_SPOTS, getCharacterMapLabel, isOffMap, isSleeping,
  MAP_COORDINATES, matchesSandboxSearch, OFF_MAP, ROUTINE_PROFILES, SANDBOX_DEFAULTS, screenToMap, stepSnapBack, stepWeatherParticles,
  WEATHER_PRESETS, zoomMapView, centerMapView, type Landmark, type MapFilter, type MapView,
  type Point, type SandboxWeather, type WeatherType } from '../../data/sandboxData';
import { asset, Chibi, Portrait } from '../../ui';
import { dayPhase, formatMinute, MAP_LANDMARKS, roomForLandmark, ROOMS, type Observation, type ObservationClockProps, type RoomId, type SandboxProps } from './model';
import { paintMap, WORLD_HEIGHT, WORLD_WIDTH } from './mapScene';
import { ObservationClock } from './ObservationClock';

interface OverworldProps extends SandboxProps, ObservationClockProps {
  room: RoomId;
  initialLandmark: string | null;
  initialControls: boolean;
  initialMember: string | null;
  enterRoom: (room: RoomId) => void;
  weather: SandboxWeather;
  clock: string;
  calendar: string;
  weatherChoice: WeatherType | 'auto';
  onWeatherChoice: (value: WeatherType | 'auto') => void;
}

interface SpritePosition { x: number; y: number; ox: number; oy: number; vx: number; vy: number; }
interface Gesture { origin: Point; camera: MapView; character?: CharacterId; moved: boolean; }

const tw = (value: number) => value.toFixed(1);
const filters = Object.entries(BAND_FILTERS);

export function TokyoOverworldView({ room, initialLandmark, initialControls, initialMember, enterRoom, observation, weather, clock, calendar, now,
  onInspect, onMenu, onSearch, audioPlaying, onAudio, clockMode, onClockMode, onPreviewMinute, weatherChoice, onWeatherChoice }: OverworldProps) {
  const [selected, setSelected] = useState<Landmark | undefined>(() => MAP_LANDMARKS.find(landmark => landmark.id === initialLandmark));
  const [controls, setControls] = useState<'time' | 'settings' | 'places' | 'off-map' | null>(initialControls ? 'time' : null);
  const [bonds, setBonds] = useState<boolean>(SANDBOX_DEFAULTS.showBonds);
  const [terrain, setTerrain] = useState<boolean>(SANDBOX_DEFAULTS.showTerrain);
  const [snap, setSnap] = useState<boolean>(SANDBOX_DEFAULTS.snapBackEnabled);
  const [filter, setFilter] = useState<MapFilter>('all');
  const [query, setQuery] = useState('');
  const [entering, setEntering] = useState(false);
  const field = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const mapArt = useRef<HTMLImageElement>(null);
  const markers = useRef(new Map<string, HTMLButtonElement>());
  const sprites = useRef(new Map<CharacterId, HTMLButtonElement>());
  const spritePositions = useRef(new Map<CharacterId, SpritePosition>());
  const view = useRef<MapView>({ x: 0, y: 0, scale: .6 });
  const target = useRef(view.current);
  const size = useRef({ width: 0, height: 0, density: 1 });
  const gestures = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | undefined>(undefined);
  const pinch = useRef<{ base: MapView; center: Point; distance: number } | undefined>(undefined);
  const ignoreClick = useRef(false);
  const enterTimer = useRef<number | undefined>(undefined);
  const current = useRef({ observation, weather, bonds, terrain, snap });
  current.current = { observation, weather, bonds, terrain, snap };

  const located = CHARACTER_ROSTER.map(character => {
    const routine = observation.routines[character.id];
    const offMap = isOffMap(routine.loc, routine.act);
    const matched = matchesSandboxSearch({ ...character.sandbox, currentLocation: routine.loc }, filter, query)
      || (filter === 'all' && character.aliases.some(alias => alias.toLowerCase().includes(query.trim().toLowerCase())));
    return { character, routine, offMap, matched };
  });
  const travelers = located.filter(value => value.offMap);
  const roomTarget = selected ? roomForLandmark(selected.id) : undefined;
  const focusedMember = CHARACTER_ROSTER.find(character => character.id === initialMember)?.id;
  const artSource = asset('assets/generated/map-tokyo-astral.png');

  function fit() {
    const { width, height } = size.current;
    const scale = Math.max(.17, Math.min(width / 1510, height / 915));
    target.current = centerMapView(MAP_COORDINATES.resetCenter, width, height, scale);
  }

  function focus(point: Point, scale?: number) {
    const { width, height } = size.current;
    target.current = centerMapView(point, width, height, scale ?? Math.max(Math.min(width / 1050, .93), view.current.scale));
  }

  function zoom(factor: number) {
    const { width, height } = size.current;
    target.current = zoomMapView(view.current, { x: width / 2, y: height / 2 }, view.current.scale * factor);
  }

  function chooseLandmark(landmark: Landmark) {
    setSelected(landmark);
    focus(landmark);
  }

  function openRoom(id: RoomId) {
    if (enterTimer.current) return;
    if (selected) focus(selected, Math.max(view.current.scale * 1.3, .85));
    setEntering(true);
    enterTimer.current = window.setTimeout(() => enterRoom(id), 240);
  }

  function inspect(character: Character) {
    const routine = observation.routines[character.id];
    if (!isOffMap(routine.loc, routine.act)) {
      const position = spritePositions.current.get(character.id);
      focus(position ?? { x: routine.ox, y: routine.oy });
    }
    onInspect(character, routine);
  }

  useEffect(() => {
    const el = field.current;
    const layer = canvas.current;
    const art = mapArt.current;
    const ctx = layer?.getContext('2d');
    if (!el || !layer || !ctx || !art) return;
    const mapImage = art;
    const particles = createSandboxParticles();
    let raf = 0;
    let last = 0;
    let frame = 0;
    let anchorScenario: Observation['scenario'] | undefined;
    const resize = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      const density = Math.min(window.devicePixelRatio || 1, 2);
      size.current = { width, height, density };
      layer.width = Math.round(width * density); layer.height = Math.round(height * density);
      fit();
      view.current = target.current;
      const anchor = MAP_LANDMARKS.find(item => item.id === initialLandmark);
      if (focusedMember) {
        // The camera uses the schedule's exact coordinate, before visual separation of nearby sprites.
        const { ox, oy } = ROUTINE_PROFILES[current.current.observation.scenario][focusedMember];
        focus({ x: ox, y: oy }, Math.max(.6, view.current.scale));
        view.current = target.current;
      } else if (anchor && anchor.id !== ROOMS.ring.landmark && width < 655) {
        focus(anchor, Math.max(.42, view.current.scale));
      }
    };
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    resize();
    function handleWheel(event: WheelEvent) {
      if (!el) return;
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      target.current = zoomMapView(view.current, { x: event.clientX - rect.left, y: event.clientY - rect.top },
        view.current.scale * (event.deltaY < 0 ? MAP_COORDINATES.wheelZoom.inFactor : MAP_COORDINATES.wheelZoom.outFactor), 'wheel');
    }
    el.addEventListener('wheel', handleWheel, { passive: false });

    function animate(time: number) {
      raf = requestAnimationFrame(animate);
      if (time - last < 26 || !ctx) return;
      last = time;
      frame++;
      const { width, height, density } = size.current;
      const config = current.current;
      const { minute, routines, scenario } = config.observation;
      const prev = view.current;
      const ease = .24;
      const next = gesture.current || pinch.current ? target.current : {
        x: prev.x + (target.current.x - prev.x) * ease,
        y: prev.y + (target.current.y - prev.y) * ease,
        scale: prev.scale + (target.current.scale - prev.scale) * ease,
      };
      view.current = next;
      const screen = (point: Point) => ({ x: next.x + point.x * next.scale, y: next.y + point.y * next.scale });
      const activePositions = new Map<CharacterId, Point>();
      for (const [i, { id }] of CHARACTER_ROSTER.entries()) {
        const routine = routines[id];
        const asleep = isSleeping(routine.act, scenario);
        const bob = asleep ? 0 : Math.sin(time / 690 + i) * 15;
        const goal = { ox: routine.ox + bob, oy: routine.oy + Math.cos(time / 1200 + i) * (asleep ? 0 : 6) };
        const prior = spritePositions.current.get(id) ?? { x: routine.ox, y: routine.oy, ...goal, vx: 0, vy: 0 };
        const state = { ...prior, ...goal };
        const dragging = gesture.current?.character === id && gesture.current.moved;
        const scenarioChanged = anchorScenario !== scenario || !spritePositions.current.has(id);
        const position = dragging ? state : scenarioChanged ? { ...state, x: goal.ox, y: goal.oy, vx: 0, vy: 0 }
          : config.snap ? stepSnapBack(state) : {
          ...state, x: prior.x + goal.ox - prior.ox, y: prior.y + goal.oy - prior.oy,
        };
        spritePositions.current.set(id, position);

        const node = sprites.current.get(id);
        if (!node || node.hidden) continue;
        activePositions.set(id, position);
        const point = screen(position);
        node.style.translate = tw(point.x) + 'px ' + tw(point.y) + 'px';
        node.style.zIndex = String(id === focusedMember ? 86 : 24 + Math.max(0, Math.round(position.y / 22)));
        node.style.setProperty('--map-facing', position.x < prior.x - .01 ? '-1' : '1');
      }
      anchorScenario = scenario;
      for (const landmark of MAP_LANDMARKS) {
        const element = markers.current.get(landmark.id);
        if (!element) continue;
        const point = screen(landmark);
        element.style.translate = tw(point.x) + 'px ' + tw(point.y) + 'px';
      }

      stepWeatherParticles(particles, config.weather.type, frame);
      ctx.setTransform(density, 0, 0, density, 0, 0);
      ctx.clearRect(0, 0, width, height);
      mapImage.style.transform = `translate(${next.x}px, ${next.y}px) scale(${next.scale})`;
      ctx.translate(next.x, next.y); ctx.scale(next.scale, next.scale);
      paintMap(ctx, { time, minute, scenario, weather: config.weather.type, terrain: config.terrain, bonds: config.bonds,
        positions: activePositions, hasArt: mapImage.complete && mapImage.naturalWidth > 0, particles });
    }
    raf = requestAnimationFrame(animate);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      el.removeEventListener('wheel', handleWheel);
      window.clearTimeout(enterTimer.current);
    };
  }, [initialLandmark, focusedMember]);

  function local(event: PointerEvent): Point {
    const rect = field.current?.getBoundingClientRect();
    return { x: event.clientX - (rect?.left ?? 0), y: event.clientY - (rect?.top ?? 0) };
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    const point = local(event);
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button');
    const character = button?.dataset.sprite as CharacterId | undefined;
    // Keep landmark clicks native. Sprites capture their own pointer, preserving keyboard and click behavior.
    if (button && !character) return;
    ignoreClick.current = false;
    (button ?? event.currentTarget).setPointerCapture(event.pointerId);
    gestures.current.set(event.pointerId, point);
    if (gestures.current.size === 2) {
      const [a, b] = [...gestures.current.values()];
      pinch.current = { base: view.current, distance: Math.hypot(a.x - b.x, a.y - b.y),
        center: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
      gesture.current = undefined;
      ignoreClick.current = true;
      return;
    }
    gesture.current = { origin: point, camera: view.current, character, moved: false };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!gestures.current.has(event.pointerId)) return;
    const point = local(event);
    gestures.current.set(event.pointerId, point);
    const pinchGesture = pinch.current;
    if (pinchGesture && gestures.current.size === 2) {
      const [a, b] = [...gestures.current.values()];
      const factor = Math.hypot(a.x - b.x, a.y - b.y) / Math.max(pinchGesture.distance, 1);
      const next = zoomMapView(pinchGesture.base, pinchGesture.center, pinchGesture.base.scale * factor);
      target.current = { ...next, x: next.x + (a.x + b.x) / 2 - pinchGesture.center.x,
        y: next.y + (a.y + b.y) / 2 - pinchGesture.center.y };
      return;
    }
    const pan = gesture.current;
    if (!pan) return;
    const dx = point.x - pan.origin.x;
    const dy = point.y - pan.origin.y;
    if (!pan.moved && Math.hypot(dx, dy) < MAP_COORDINATES.touchMoveThreshold) return;
    pan.moved = true;
    ignoreClick.current = true;
    if (pan.character) {
      const previous = spritePositions.current.get(pan.character);
      const position = screenToMap(point, view.current);
      if (previous) spritePositions.current.set(pan.character, {
        ...previous, x: Math.max(6, Math.min(WORLD_WIDTH - 6, position.x)), y: Math.max(6, Math.min(WORLD_HEIGHT - 6, position.y)),
        vx: 0, vy: 0,
      });
    } else {
      target.current = { ...pan.camera, x: pan.camera.x + dx, y: pan.camera.y + dy };
    }
  }

  function finishPointer(event: PointerEvent<HTMLDivElement>) {
    if (!gestures.current.delete(event.pointerId)) return;
    gesture.current = undefined;
    pinch.current = undefined;
  }

  function toggleControls(value: typeof controls) { setControls(previous => previous === value ? null : value); }

  return <main className="sb-shell sb-overworld" data-entering={entering} aria-label="东京星轨全景大地图">
    <header className="sb-map-hud">
      <button type="button" className="sb-map-return" onClick={() => enterRoom(room)}><ChevronLeft size={19}/> 返回据点</button>
      <div className="sb-room-title"><span>星轨观测 <b> / </b> TOKYO OVERWORLD</span><h1>东京星轨<small> · 全景大地图</small></h1></div>
      <button type="button" className="sb-icon-button sb-search-trigger" aria-label="检索" onClick={onSearch}><Search size={20}/></button>
      <button type="button" className="sb-icon-button" aria-label="营地菜单" onClick={onMenu}><Menu size={22}/></button>
    </header>
    <div className="sb-map-field" style={{ '--map-art': `url("${artSource}")` } as CSSProperties}
      ref={field} onPointerDown={onPointerDown} onPointerMove={onPointerMove}
      onPointerUp={finishPointer} onPointerCancel={finishPointer}>
      <img className="sb-map-art" ref={mapArt} src={artSource} alt="" draggable={false}
        width={WORLD_WIDTH} height={WORLD_HEIGHT} onError={event => { event.currentTarget.hidden = true; }}/>
      <canvas ref={canvas} aria-hidden="true"/>
      {MAP_LANDMARKS.map(landmark => <button type="button" className="sb-map-marker" key={landmark.id}
        aria-pressed={selected?.id === landmark.id} data-base={Boolean(roomForLandmark(landmark.id))}
        ref={element => { if (element) markers.current.set(landmark.id, element); else markers.current.delete(landmark.id); }}
        onClick={() => chooseLandmark(landmark)} style={{ '--pin': landmark.color } as CSSProperties} title={landmark.name}>
        <span className="sb-map-pin">{roomForLandmark(landmark.id) ? '✦' : '◇'}</span><span className="sb-map-pin-label">{landmark.name}</span>
      </button>)}
      {located.map(({ character, routine, offMap, matched }, i) => {
        const sleeping = isSleeping(routine.act, observation.scenario, clockMode);
        const speaks = !sleeping && (Math.floor(now.getTime() / 1000) + i * 11) % 123 < 4;
        return <button type="button" key={character.id} className="sb-map-sprite" data-sprite={character.id} data-sleeping={sleeping}
          data-focused={character.id === focusedMember}
          hidden={offMap || !matched} aria-label={'观察' + character.nameZh} title={getCharacterMapLabel({ ...character.sandbox,
            currentLocation: routine.loc, currentAction: routine.act }, observation.scenario, clockMode)}
          ref={element => { if (element) sprites.current.set(character.id, element); else sprites.current.delete(character.id); }}
          onClick={event => {
            if (event.detail !== 0 && ignoreClick.current) { ignoreClick.current = false; return; }
            inspect(character);
          }}
          style={{ '--member': character.colors.accent, '--delay': -i * .2 + 's' } as CSSProperties}>
          <span className="sb-map-sprite-image"><Chibi character={character}/></span>
          {sleeping ? <span className="sb-zzz" aria-hidden="true">Zzz</span> : null}
          {speaks ? <span className="sb-walker-quote" aria-hidden="true">{routine.quote}</span> : null}
          <span className="sb-map-sprite-label">{character.nameZh}</span>
        </button>;
      })}
    </div>

    <aside className="sb-world-clock">
      <span className="sb-kicker">{calendar} · {dayPhase(observation.minute)}</span>
      <div><time>{observation.preview ? formatMinute(observation.minute) : clock}</time><abbr title="日本标准时间">JST</abbr>
        <span title={weather.label}>{weather.icon} {weather.temperature}</span></div>
      <button type="button" className="sb-time-button" aria-expanded={controls === 'time'} onClick={() => toggleControls('time')}>
        <Clock3 size={15}/> {observation.preview ? '时刻预览' : '实时观测'} <span>◈</span></button>
    </aside>
    <aside className="sb-map-toolbar" aria-label="地图操作">
      <button type="button" aria-label="放大地图" title="放大地图" onClick={() => zoom(1.22)}><Plus size={20}/></button>
      <button type="button" aria-label="缩小地图" title="缩小地图" onClick={() => zoom(.82)}><Minus size={20}/></button>
      <button type="button" aria-label="重置地图视角" title="重置地图视角" onClick={fit}><LocateFixed size={19}/></button>
      <button type="button" aria-label="地图设置" title="地图设置" aria-expanded={controls === 'settings'} onClick={() => toggleControls('settings')}><SlidersHorizontal size={19}/></button>
      <button type="button" aria-label="地标档案" title="地标档案" aria-expanded={controls === 'places'} onClick={() => toggleControls('places')}><MapPinned size={19}/></button>
      <button type="button" aria-label="声音 BGM" title="声音 BGM" aria-pressed={audioPlaying} onClick={onAudio}>
        {audioPlaying ? <Volume2 size={19}/> : <VolumeX size={19}/>}</button>
    </aside>
    <button type="button" className="sb-offmap" onClick={() => toggleControls('off-map')} aria-expanded={controls === 'off-map'}>
      <Compass size={16}/> 都外动态 <span>{travelers.length}</span></button>

    {controls ? <section className={'sb-map-panel sb-map-panel-' + controls} aria-label="地图信息">
      <header><h2>{controls === 'time' ? '24h 时刻观测' : controls === 'settings' ? '地图设置' : controls === 'places' ? '东京地标档案' : '都外漫游与远征动态'}</h2>
        <button type="button" aria-label="关闭地图面板" onClick={() => setControls(null)}><X size={19}/></button></header>
      {controls === 'time' ? <>
        <p className="sb-map-clock-label">{observation.clockLabel}</p>
        <ObservationClock {...{ observation, clockMode, onClockMode, onPreviewMinute }}/>
      </> : null}
      {controls === 'settings' ? <>
        <label className="sb-map-form-row"><span>成员检索</span><input type="search" placeholder="姓名、位置或职责" value={query} onChange={e => setQuery(e.target.value)}/></label>
        <label className="sb-map-form-row"><span>乐团</span><select value={filter} onChange={e => setFilter(e.target.value as MapFilter)}>
          <option value="all">全部成员</option>{filters.map(([key, band]) => <option key={key} value={key}>{band}</option>)}
        </select></label>
        <label className="sb-map-form-row"><span>气象</span><select value={weatherChoice} onChange={e => onWeatherChoice(e.target.value as WeatherType | 'auto')}>
          <option value="auto">东京天气 / 场景默认</option>
          {Object.entries(WEATHER_PRESETS).map(([key, item]) => <option key={key} value={key}>{item.icon} {item.label}</option>)}
        </select></label>
        <div className="sb-map-checks">
          <label><input type="checkbox" checked={bonds} onChange={e => setBonds(e.target.checked)}/> 羁绊连线</label>
          <label><input type="checkbox" checked={terrain} onChange={e => setTerrain(e.target.checked)}/> 立体地形</label>
          <label><input type="checkbox" checked={snap} onChange={e => setSnap(e.target.checked)}/> 拖拽回弹</label>
        </div>
      </> : null}
      {controls === 'places' ? <div className="sb-map-places">
        {MAP_LANDMARKS.map(landmark => <button type="button" key={landmark.id} onClick={() => { chooseLandmark(landmark); setControls(null); }}>
          {landmark.icon} {landmark.name}</button>)}
        {EXTENDED_SPOTS.map(spot => <details key={spot.id}><summary>{spot.name}</summary><p>{spot.desc}</p><blockquote>{spot.quote}</blockquote></details>)}
      </div> : null}
      {controls === 'off-map' ? <div className="sb-map-travelers">{travelers.length ? travelers.map(({ character, routine }) =>
        <button type="button" key={character.id} onClick={() => inspect(character)}><Portrait character={character}/>
          <span>{character.nameZh}<small>{routine.loc}</small></span></button>) : <p>{OFF_MAP.emptyLabel}</p>}</div> : null}
    </section> : null}

    {selected && !controls ? <section className="sb-landmark-info" aria-label="当前地标">
      <button type="button" className="sb-landmark-close" aria-label="关闭地标介绍" onClick={() => setSelected(undefined)}><X size={18}/></button>
      <p className="sb-kicker">{selected.icon} {roomTarget ? '星轨据点' : '东京地标'}</p>
      <h2>{selected.name}</h2><p>{selected.desc}</p>
      {roomTarget ? <button type="button" className="sb-enter-room" onClick={() => openRoom(roomTarget)}><DoorOpen size={19}/> 进入 2.5D 据点房间</button> : null}
    </section> : null}

    <nav className="sb-map-party" aria-label="东京全员动态">
      {located.filter(value => value.matched).map(({ character, routine, offMap }) =>
        <button type="button" className="sb-map-party-member" key={character.id} onClick={() => inspect(character)}
          title={routine.loc} aria-label={character.nameZh + ' · ' + routine.loc}
          style={{ '--member': character.colors.accent } as CSSProperties}>
          <span className="sb-map-party-icon"><Chibi character={character}/></span>
          <span><strong>{character.nameZh}</strong><small>{offMap ? OFF_MAP.label : routine.loc.split(/\s*[·(（]/, 1)[0]}</small>
            <small className="sb-party-band">{character.band}</small></span>
        </button>)}
      {!located.some(value => value.matched) ? <p>没有符合检索条件的成员。</p> : null}
    </nav>
  </main>;
}
