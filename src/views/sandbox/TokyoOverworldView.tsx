import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { preload } from 'react-dom';
import { ChevronLeft, Compass, DoorOpen, LocateFixed, MapPinned, Menu, Minus, Plus, Search, SlidersHorizontal, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { CHARACTER_ROSTER, type Character, type CharacterId } from '../../data/characters';
import { BAND_FILTERS, createSandboxParticles, EXTENDED_SPOTS, isOffMap,
  MAP_COORDINATES, matchesSandboxSearch, OFF_MAP, ROUTINE_PROFILES, SANDBOX_DEFAULTS, screenToMap, stepSnapBack, stepWeatherParticles,
  RAIL_ROUTES, WEATHER_PRESETS, zoomMapView, centerMapView, type Landmark, type MapFilter, type MapView,
  type Point, type SandboxWeather, type WeatherType } from '../../data/sandboxData';
import { AnimatedChibi, asset, Chibi, Portrait } from '../../ui';
import { dayPhase, formatMinute, MAP_LANDMARKS, roomForLandmark, ROOMS, type Observation, type ObservationClockProps, type RoomId, type SandboxProps } from './model';
import { arrangeMapParty, LANDMARK_BUILDINGS, MAP_BUILDING_BOUNDS, paintMap, WORLD_HEIGHT, WORLD_WIDTH } from './mapScene';
import { ObservationClock } from './ObservationClock';
import { CHIBI_REACTION_MS, resolveChibiPose, routineIsAsleep } from './chibiMotion';

interface OverworldProps extends SandboxProps, ObservationClockProps {
  room: RoomId;
  initialLandmark: string | null;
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
const compactPlaceNames: Record<string, string> = {
  lm_callcenter: '客服中心', lm_train: '山手线', lm_studio_alta: 'Studio Alta',
  lm_rehearsal_generic: '排练空间', lm_studio: '喵梦工作室', lm_station_stage: '电视台演播楼',
};

const landmarkArt = Object.fromEntries(Object.entries(LANDMARK_BUILDINGS).map(([id, building]) =>
  [id, asset(`assets/generated/map-landmarks/landmark-${building.file}.png`)]));

export function TokyoOverworldView({ room, initialLandmark, initialMember, enterRoom, observation, weather, clock, calendar, now,
  onInspect, onMenu, onSearch, audioPlaying, onAudio, clockMode, onClockMode, onPreviewMinute, weatherChoice, onWeatherChoice }: OverworldProps) {
  for (const src of Object.values(landmarkArt)) preload(src, { as: 'image' });

  const [selected, setSelected] = useState<Landmark | undefined>(() => MAP_LANDMARKS.find(landmark => landmark.id === initialLandmark));
  const [controls, setControls] = useState<'settings' | 'places' | 'off-map' | null>(null);
  const [bonds, setBonds] = useState<boolean>(SANDBOX_DEFAULTS.showBonds);
  const [terrain, setTerrain] = useState(false);
  const [snap, setSnap] = useState<boolean>(SANDBOX_DEFAULTS.snapBackEnabled);
  const [filter, setFilter] = useState<MapFilter>('all');
  const [query, setQuery] = useState('');
  const [entering, setEntering] = useState(false);
  const [walking, setWalking] = useState<ReadonlySet<CharacterId>>(() => new Set());
  const [reaction, setReaction] = useState<{ id: CharacterId; at: number }>();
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
  const reactionTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(reactionTimer.current), []);

  const located = CHARACTER_ROSTER.map(character => {
    const routine = observation.routines[character.id];
    const offMap = isOffMap(routine.loc, routine.act);
    const matched = matchesSandboxSearch({ ...character.sandbox, currentLocation: routine.loc }, filter, query)
      || (filter === 'all' && character.aliases.some(alias => alias.toLowerCase().includes(query.trim().toLowerCase())));
    return { character, routine, offMap, matched };
  });
  const travelers = located.filter(value => value.offMap);
  const visibleMembers = located.filter(value => !value.offMap && value.matched).map(({ character }) => character.id);
  const current = useRef({ observation, weather, bonds, terrain, snap, visibleMembers, reaction });
  current.current = { observation, weather, bonds, terrain, snap, visibleMembers, reaction };
  const roomTarget = selected ? roomForLandmark(selected.id) : undefined;
  const focusedMember = CHARACTER_ROSTER.find(character => character.id === initialMember)?.id;
  const artSource = asset('assets/generated/map-tokyo-astral.png');

  function fit() {
    const { width, height } = size.current;
    const compact = width <= 560;
    const { left, right, top, bottom } = MAP_BUILDING_BOUNDS;
    const hudBottom = compact ? Math.min(180, height * .25) : Math.min(88, height * .22);
    const footerTop = height - Math.min(120, height * .19);
    const scale = Math.min((width - (compact ? 40 : 108)) / (right - left), (footerTop - hudBottom) / (bottom - top));
    const center = { x: (left + right) / 2, y: (top + bottom) / 2 };
    target.current = centerMapView(center, width, hudBottom + footerTop, Math.max(.08, scale));
  }

  function focus(point: Point, scale?: number) {
    const { width, height } = size.current;
    const cover = Math.max(width / WORLD_WIDTH, height / WORLD_HEIGHT);
    const zoom = Math.max(cover, scale ?? Math.max(cover * 1.17, view.current.scale));
    const centered = centerMapView({ x: point.x, y: point.y - 28 / zoom }, width, height, zoom);
    target.current = {
      ...centered,
      x: Math.min(0, Math.max(width - WORLD_WIDTH * zoom, centered.x)),
      y: Math.min(0, Math.max(height - WORLD_HEIGHT * zoom, centered.y)),
    };
  }

  function zoom(factor: number) {
    const { width, height } = size.current;
    if (factor < 1 && view.current.scale <= MAP_COORDINATES.pinchZoom.minScale) {
      fit();
      return;
    }
    target.current = zoomMapView(view.current, { x: width / 2, y: height / 2 }, view.current.scale * factor);
  }

  function chooseLandmark(landmark: Landmark) {
    setSelected(landmark);
    focus(landmark);
  }

  function reactToChibi(id: CharacterId) {
    setReaction({ id, at: performance.now() });
    window.clearTimeout(reactionTimer.current);
    reactionTimer.current = window.setTimeout(() => setReaction(undefined), CHIBI_REACTION_MS);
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
    const mapField = el;
    const mapImage = art;
    const particles = createSandboxParticles();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let last = 0;
    let frame = 0;
    let layout = new Map<CharacterId, Point>();
    let layoutScale = 0;
    let layoutKey = '';
    let movingKey = '';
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
      if (!width || !height) return;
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
      const compact = width <= 560;
      const overview = compact && next.scale < .50;
      mapField.toggleAttribute('data-overview', overview);
      const sceneKey = [scenario, compact, overview, ...config.visibleMembers].join('/');
      const sceneChanged = sceneKey !== layoutKey;
      const zoomChanged = Math.abs(layoutScale - next.scale) > .006;
      if (sceneChanged || zoomChanged) {
        layout = arrangeMapParty(config.visibleMembers, ROUTINE_PROFILES[scenario], next.scale, compact, overview ? width : undefined);
        layoutScale = next.scale;
        layoutKey = sceneKey;
      }
      const activePositions = new Map<CharacterId, Point>();
      const moving = new Set<CharacterId>();
      for (const [i, { id }] of CHARACTER_ROSTER.entries()) {
        const routine = routines[id];
        const origin = layout.get(id) ?? { x: routine.ox, y: routine.oy };
        const awake = !routineIsAsleep(routine.act, minute) && config.reaction?.id !== id;
        const strolling = awake && !routine.room && /步行返家|快步走|漫步/.test(routine.act);
        const goal = { ox: origin.x + (strolling ? Math.sin(time / 1450 + i) * 9 : 0), oy: origin.y };
        const prior = spritePositions.current.get(id);
        const initial = { ...goal, x: goal.ox, y: goal.oy, vx: 0, vy: 0 };
        const lastPosition = prior ?? initial;
        const state = { ...lastPosition, ...goal };
        const dragging = gesture.current?.character === id && gesture.current.moved;
        const relayout = zoomChanged && !sceneChanged;
        const position = dragging ? state : config.snap ? (relayout ? initial : stepSnapBack(state)) : {
          ...state, x: lastPosition.x + goal.ox - lastPosition.ox, y: lastPosition.y + goal.oy - lastPosition.oy,
        };
        spritePositions.current.set(id, position);

        const node = sprites.current.get(id);
        if (!node || node.hidden) continue;
        activePositions.set(id, position);
        const point = screen(position);
        node.style.translate = tw(point.x) + 'px ' + tw(point.y) + 'px';
        const margin = Math.min(108, width * .28);
        node.style.setProperty('--map-popover-shift', tw(Math.max(margin, Math.min(width - margin, point.x)) - point.x) + 'px');
        node.style.zIndex = String(id === config.reaction?.id || id === focusedMember ? 120 : 24 + Math.max(0, Math.round(position.y / 22)));
        const dx = position.x - lastPosition.x;
        const dy = position.y - lastPosition.y;
        if (awake && (dragging || !relayout && Math.hypot(dx, dy) * next.scale > .24)) {
          moving.add(id);
          if (Math.abs(dx) > .035) node.style.setProperty('--map-facing', dx < 0 ? (id === 'sakiko' ? '1' : '-1') : (id === 'sakiko' ? '-1' : '1'));
        }
      }
      const nextMovingKey = [...moving].join('/');
      if (movingKey !== nextMovingKey) {
        movingKey = nextMovingKey;
        setWalking(moving);
      }
      for (const landmark of MAP_LANDMARKS) {
        const element = markers.current.get(landmark.id);
        if (!element) continue;
        const point = screen(landmark);
        element.style.translate = tw(point.x) + 'px ' + tw(point.y) + 'px';
        const building = LANDMARK_BUILDINGS[landmark.id];
        if (building) element.style.setProperty('--landmark-size', tw(building.width * next.scale) + 'px');
      }

      stepWeatherParticles(particles, config.weather.type, frame);
      ctx.setTransform(density, 0, 0, density, 0, 0);
      ctx.clearRect(0, 0, width, height);
      mapImage.style.transform = `translate3d(${next.x}px, ${next.y}px, 0) scale(${next.scale})`;
      ctx.translate(next.x, next.y); ctx.scale(next.scale, next.scale);
      paintMap(ctx, { time, minute, scenario, weather: config.weather.type, terrain: config.terrain, bonds: config.bonds,
        positions: activePositions, hasArt: mapImage.complete && mapImage.naturalWidth > 0, particles, reduceMotion: reduceMotion.matches,
        viewport: { left: -next.x / next.scale, top: -next.y / next.scale, right: (width - next.x) / next.scale, bottom: (height - next.y) / next.scale } });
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
      if (previous) {
        const movingLeft = position.x < previous.x;
        sprites.current.get(pan.character)?.style.setProperty('--map-facing', (pan.character === 'sakiko' ? !movingLeft : movingLeft) ? '-1' : '1');
        spritePositions.current.set(pan.character, {
          ...previous, x: Math.max(6, Math.min(WORLD_WIDTH - 6, position.x)), y: Math.max(6, Math.min(WORLD_HEIGHT - 6, position.y)),
          vx: 0, vy: 0,
        });
      }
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
      {MAP_LANDMARKS.map(landmark => {
        const base = roomForLandmark(landmark.id);
        const building = LANDMARK_BUILDINGS[landmark.id];
        const label = base ? ROOMS[base].label : compactPlaceNames[landmark.id] ?? landmark.name;
        const [left, top, width, height] = building?.crop ?? [0, 0, 512, 512];
        return <button type="button" className="sb-map-marker" key={landmark.id}
          aria-pressed={selected?.id === landmark.id} aria-label={label} data-base={Boolean(base)}
          data-landmark={landmark.id} data-building={building ? '' : undefined}
          ref={element => { if (element) markers.current.set(landmark.id, element); else markers.current.delete(landmark.id); }}
          onClick={() => chooseLandmark(landmark)} style={{ '--pin': landmark.color } as CSSProperties} title={landmark.name}>
          {building ? <span className="sb-map-miniature" style={{ aspectRatio: `${width} / ${height}` }}>
            <img src={landmarkArt[landmark.id]} alt="" draggable={false}
              width={512} height={512} style={{ width: `${512 / width * 100}%`, left: `${-left / width * 100}%`, top: `${-top / height * 100}%` }}/>
          </span> : <span className="sb-map-pin" aria-hidden="true"><span>✦</span></span>}
          <span className="sb-map-pin-label">{building && base ? <i aria-hidden="true"/> : null}{label}</span>
        </button>;
      })}
      {located.map(({ character, routine, offMap, matched }, i) => {
        if (offMap || !matched) return null;
        const tapped = reaction?.id === character.id;
        const phase = (Math.floor(now.getTime() / 1000) + i * 7) % 36;
        const pose = resolveChibiPose(character.id, { context: 'overworld', asleep: routineIsAsleep(routine.act, observation.minute),
          walking: walking.has(character.id), action: phase < 5 || (character.id === 'sakiko' && /钢琴|触键|琴童/.test(routine.act)),
          audio: audioPlaying, tapped });
        return <button type="button" key={character.id} className="sb-map-sprite" data-sprite={character.id} data-reacting={tapped}
          data-focused={character.id === focusedMember}
          aria-label={`互动 · ${character.nameZh} · ${routine.loc} · ${routine.act}`}
          ref={element => { if (element) sprites.current.set(character.id, element); else sprites.current.delete(character.id); }}
          onClick={event => {
            if (event.detail !== 0 && ignoreClick.current) { ignoreClick.current = false; return; }
            reactToChibi(character.id);
          }}
          style={{ '--member': character.colors.accent } as CSSProperties}>
          <span className="sb-map-sprite-image"><AnimatedChibi character={character} pose={pose} tappedAt={tapped ? reaction.at : undefined}/></span>
          {pose === 'sleep' ? <span className="sb-zzz" aria-hidden="true">Zzz</span> : null}
          {tapped ? <><span className="sb-walker-quote" aria-hidden="true">{routine.quote || character.sandbox.quote}</span>
            <Sparkles key={reaction.at} className="sb-pat-stars" size={24} aria-hidden="true"/></> :
            <span className="sb-map-sprite-tooltip" aria-hidden="true"><strong>{routine.loc}</strong><span>{routine.act}</span></span>}
          <span className="sb-map-sprite-label">{character.nameZh}</span>
        </button>;
      })}
    </div>

    <aside className="sb-world-clock" aria-label="24h 时刻观测">
      <span className="sb-kicker"><span className="sb-live-dot" data-live={!observation.preview}/>{calendar} · {dayPhase(observation.minute)}</span>
      <div className="sb-clock-readout"><time>{observation.preview ? formatMinute(observation.minute) : clock}</time><abbr title="日本标准时间">JST</abbr>
        <span title={weather.label}>{weather.icon} {weather.temperature}</span></div>
      <ObservationClock {...{ observation, clockMode, onClockMode, onPreviewMinute }}/>
    </aside>
    <aside className="sb-map-toolbar" aria-label="地图操作">
      <button type="button" aria-label="放大地图" title="放大地图" onClick={() => zoom(1.22)}><Plus size={20}/></button>
      <button type="button" aria-label="缩小地图" title="缩小地图" onClick={() => zoom(.82)}><Minus size={20}/></button>
      <button type="button" aria-label="重置地图视角" title="重置地图视角" onClick={fit}
        onPointerUp={event => {
          // Touch browsers can suppress the click immediately after a gesture.
          if (event.pointerType === 'touch' && event.currentTarget.contains(document.elementFromPoint(event.clientX, event.clientY))) fit();
        }}><LocateFixed size={19}/></button>
      <button type="button" aria-label="地图设置" title="地图设置" aria-expanded={controls === 'settings'} onClick={() => toggleControls('settings')}><SlidersHorizontal size={19}/></button>
      <button type="button" aria-label="地标档案" title="地标档案" aria-expanded={controls === 'places'} onClick={() => toggleControls('places')}><MapPinned size={19}/></button>
      <button type="button" aria-label="声音 BGM" title="声音 BGM" aria-pressed={audioPlaying} onClick={onAudio}>
        {audioPlaying ? <Volume2 size={19}/> : <VolumeX size={19}/>}</button>
    </aside>
    <button type="button" className="sb-offmap" onClick={() => toggleControls('off-map')} aria-expanded={controls === 'off-map'}>
      <Compass size={16}/> 都外动态 <span>{travelers.length}</span></button>
    <aside className="sb-rail-legend" aria-label="轨道图例">
      {Object.values(RAIL_ROUTES).reverse().map(route =>
        <span key={route.label} style={{ '--rail': route.track.color } as CSSProperties}><i aria-hidden="true"/>
          {route.label.replace(/^\S+\s/, '')}</span>)}
    </aside>

    {controls ? <section className={'sb-map-panel sb-map-panel-' + controls} aria-label="地图信息">
      <header><h2>{controls === 'settings' ? '地图设置' : controls === 'places' ? '东京地标档案' : '都外漫游与远征动态'}</h2>
        <button type="button" aria-label="关闭地图面板" onClick={() => setControls(null)}><X size={19}/></button></header>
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
      <p className="sb-kicker">✦ {roomTarget ? '星轨据点' : '东京地标'}</p>
      <h2>{roomTarget ? ROOMS[roomTarget].label : selected.name}</h2><p>{selected.desc}</p>
      {roomTarget ? <>
        <div className="sb-landmark-residents" aria-label="据点驻留成员">
          {located.some(({ routine }) => routine.room === roomTarget) ? located.filter(({ routine }) => routine.room === roomTarget)
            .map(({ character }) => <button type="button" key={character.id} title={character.nameZh} aria-label={'查看' + character.nameZh}
              onClick={() => inspect(character)}><Portrait character={character}/></button>) : <small>当前时段无人驻留</small>}
        </div>
        <button type="button" className="sb-enter-room" onClick={() => openRoom(roomTarget)}><DoorOpen size={19}/> 进入 2.5D 据点房间</button>
      </> : null}
    </section> : null}

    <nav className="sb-map-party" aria-label="东京全员动态">
      {located.filter(value => value.matched).map(({ character, routine, offMap }) =>
        <button type="button" className="sb-map-party-member" key={character.id} onClick={() => inspect(character)}
          title={routine.loc + '\n' + routine.act} aria-label={character.nameZh + ' · ' + routine.loc}
          style={{ '--member': character.colors.accent } as CSSProperties}>
          <span className="sb-map-party-icon"><Chibi character={character}/></span>
          <span><strong>{character.nameZh}</strong><small>{offMap ? OFF_MAP.label : routine.loc}</small>
            <small className="sb-party-action">{routine.act}</small></span>
        </button>)}
      {!located.some(value => value.matched) ? <p>没有符合检索条件的成员。</p> : null}
    </nav>
  </main>;
}
