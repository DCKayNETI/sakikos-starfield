import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, BookText, CalendarDays, ChevronLeft, Disc3, Eye, EyeOff, House, Info, LocateFixed, Menu, Search, Sparkles, Users, Volume2, VolumeX } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CHARACTER_ROSTER, type Character, type CharacterId } from '../../data/characters';
import type { RoutineEntry, SandboxWeather } from '../../data/sandboxData';
import { AnimatedChibi, asset, Modal, Portrait } from '../../ui';
import { ROOMS, ROOM_IDS, formatMinute, type ObservationClockProps, type RoomId, type SandboxProps } from './model';
import { ObservationClock } from './ObservationClock';
import { CHIBI_REACTION_MS, resolveChibiPose, routineIsAsleep } from './chibiMotion';

const ROOM_TICK_MS = 105;
const REACTION_TICKS = Math.ceil(CHIBI_REACTION_MS / ROOM_TICK_MS);

const HOTSPOTS = [
  { label: '唱片机', Icon: Disc3, to: null }, { label: '桌边日记', Icon: BookOpen, to: '/diary' },
  { label: '曲谱架', Icon: BookText, to: '/world' }, { label: '编年公告板', Icon: CalendarDays, to: '/chronicles' },
  { label: '星轨徽记', Icon: Sparkles, to: '/graph' },
] as const;

type Pane = 'info' | 'residents' | 'rooms';

function Cutaway({ room, residents, highlight, children }: { room: RoomId; residents: number; highlight: boolean; children: ReactNode }) {
  const info = ROOMS[room];
  return <div className="sb-room-scene" style={{ '--room-light': info.color } as CSSProperties} data-room={room} data-highlight={highlight}>
    <div className="sb-cutaway" aria-hidden="true">
      <div className="sb-room-ceiling"/>
      <div className="sb-room-wall"/>
      <div className="sb-room-window"><Sparkles size="29%"/></div>
      <div className="sb-room-floor"/>
      <div className="sb-room-shelf"/>
      <div className="sb-room-desk"/>
      <div className="sb-room-bench"/>
      <div className="sb-room-table"/>
      <div className="sb-room-lamp"/>
    </div>
    <img className="sb-room-art" src={asset('assets/generated/rooms/room-' + room + '.png')}
      alt="" onError={event => { event.currentTarget.hidden = true; }} />
    <div className="sb-room-illumination" aria-hidden="true" data-occupied={Boolean(residents)} />
    {children}
  </div>;
}

function RoomWalker({ character, routine, index, count, tick, sleeping, audio, pure }: {
  character: Character; routine: RoutineEntry; index: number; count: number; tick: number; sleeping: boolean;
  audio: boolean; pure: boolean;
}) {
  const [pat, setPat] = useState({ at: -REACTION_TICKS, pausedTicks: -REACTION_TICKS });
  const [custom, setCustom] = useState<number | null>(null);
  const drag = useRef<{ origin: number; width: number; left: number; moved: boolean } | null>(null);
  const ignoreClick = useRef(false);
  const stride = 72 / Math.max(1, count - 1);
  const home = count === 1 ? 50 : 14 + index * stride;
  // Each resident has a small walk zone. Adjacent zones stay at least ten percentage points apart.
  const range = Math.max(0, Math.min(5, (stride - 10) / 2));
  const left = Math.max(14, home - range);
  const right = Math.min(86, home + range);
  const constrain = (x: number) => Math.min(right, Math.max(left, x));
  const happy = tick - pat.at < REACTION_TICKS;
  const activeTick = tick - pat.pausedTicks - Math.min(tick - pat.at, REACTION_TICKS) + index * 19;
  const cycleLength = 159 + index * 9;
  const cycle = activeTick % cycleLength;
  const walking = !sleeping && !happy && (cycle < 52 || (cycle >= 78 && cycle < 130)) && !drag.current;
  const progress = cycle < 52 ? cycle / 52 : cycle < 78 ? 1 : cycle < 130 ? (130 - cycle) / 52 : 0;
  const x = constrain((custom ?? home) + (sleeping || drag.current ? 0 : (index % 2 === 0 ? 1 : -1) * progress * range));
  const pause = cycle >= 52 && cycle < 78;
  const nap = pause && (Math.floor(activeTick / cycleLength) + index) % 5 === 4;
  const pose = resolveChibiPose(character.id, { context: routine.room, asleep: sleeping || nap, walking, audio,
    action: cycle >= 130 || (character.id === 'sakiko' && pause && /琴|谱/.test(routine.act)), tapped: happy });
  const floorDepth = 16 + index % 3 * 2;
  const walkingLeft = (cycle >= 78 && cycle < 130) !== (index % 2 === 1);

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return;
    const stage = event.currentTarget.closest('.sb-room-scene')?.getBoundingClientRect();
    if (!stage) return;
    ignoreClick.current = false;
    drag.current = { origin: event.clientX, left: stage.left, width: stage.width, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    if (!drag.current || Math.abs(event.clientX - drag.current.origin) <= 6 && !drag.current.moved) return;
    drag.current.moved = true;
    setCustom(constrain((event.clientX - drag.current.left) / drag.current.width * 100));
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>) {
    ignoreClick.current = Boolean(drag.current?.moved);
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  return <button type="button" className="sb-walker" title={character.nameZh} aria-label={'与' + character.nameZh + '互动'}
    tabIndex={pure ? -1 : 0}
    style={{ left: x + '%', bottom: floorDepth + '%', zIndex: 45 - floorDepth } as CSSProperties}
    onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={() => { drag.current = null; }}
    onClick={event => {
      if (pure || event.detail !== 0 && ignoreClick.current) return;
      setPat(previous => ({ at: tick, pausedTicks: previous.pausedTicks + Math.min(tick - previous.at, REACTION_TICKS) }));
    }}>
    <i className="sb-walker-shadow" aria-hidden="true"/>
    <span className="sb-walker-pose" data-hop={happy}>
      <span className="sb-walker-face" data-flipped={walking && (character.id === 'sakiko' && pose === 'walk' ? !walkingLeft : walkingLeft)}>
        <AnimatedChibi character={character} pose={pose} tappedAt={happy ? pat.at : undefined}/>
      </span>
    </span>
    {pose === 'sleep' ? <span className="sb-zzz" aria-hidden="true">Zzz</span> : null}
    {happy ? <><span className="sb-walker-quote" aria-hidden="true">{routine.quote || character.sandbox.quote}</span>
      <Sparkles key={pat.at} className="sb-pat-stars" size={26} aria-hidden="true" /></> : null}
  </button>;
}

interface BaseProps extends SandboxProps, ObservationClockProps {
  room: RoomId;
  enterRoom: (room: RoomId) => void;
  openMap: (room: RoomId, member?: CharacterId) => void;
  weather: SandboxWeather;
  clock: string;
  calendar: string;
}

export function BaseDioramaView({ room, enterRoom, openMap, observation, clockMode, onClockMode, onPreviewMinute,
  weather, clock, calendar, latest, onInspect, onMenu, onSearch, audioPlaying, onAudio }: BaseProps) {
  const [pane, setPane] = useState<Pane>();
  const [pure, setPure] = useState(false);
  const [hotspots, setHotspots] = useState(false);
  const [tick, setTick] = useState(0);
  const paneTitle = pane === 'info' ? '设施信息' : pane === 'rooms' ? '据点总览' : '实况分布';
  useEffect(() => {
    const timer = window.setInterval(() => setTick(value => value + 1), ROOM_TICK_MS);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    function restore(event: KeyboardEvent) { if (event.key === 'Escape' && !pane) setPure(false); }
    window.addEventListener('keydown', restore);
    return () => window.removeEventListener('keydown', restore);
  }, [pane]);

  const info = ROOMS[room];
  const located = CHARACTER_ROSTER.map(character => ({ character, routine: observation.routines[character.id] }));
  const roomGroups = ROOM_IDS.map(id => ({ id, members: located.filter(({ routine }) => routine.room === id) }));
  const residents = roomGroups.find(group => group.id === room)!.members;
  const elsewhere = located.filter(({ routine }) => !routine.room);
  const transit = elsewhere.filter(({ routine }) => /站台|铁道|都电|归家步道|归家阶梯/.test(routine.loc));
  const districts = elsewhere.filter(member => !transit.includes(member));
  const distribution = [
    ...roomGroups.map(({ id, members }) => ({ label: ROOMS[id].label, members })),
    { label: '东京街区与其他场所', members: districts },
    { label: '在途', members: transit },
  ];
  const observedTime = observation.preview ? formatMinute(observation.minute) : clock;

  function follow(character: Character, routine: RoutineEntry) {
    setPane(undefined);
    if (routine.room) {
      enterRoom(routine.room);
      onInspect(character, routine);
    } else {
      openMap(room, character.id);
    }
  }

  return <main className="sb-shell sb-base" data-pure={pure} aria-label="星轨据点家园">
    <div className="sb-base-atmosphere" aria-hidden="true" style={{ '--room-art': 'url("' + asset('assets/generated/rooms/room-' + room + '.png') + '")' } as CSSProperties}/>
    {!pure ? <>
      <header className="sb-hud">
        <button type="button" className="sb-map-return" onClick={() => openMap(room)}><ChevronLeft size={19}/> 大地图</button>
        <div className="sb-room-title"><span>星轨据点 <b> / </b> OBSERVATORY BASE</span><h1>{info.label}<small> · {info.name}</small></h1></div>
        <div className="sb-readouts">
          <span title={calendar} className="sb-hud-clock"><span className="sb-live-dot"/><time>{observedTime}</time><abbr title="日本标准时间">JST</abbr></span>
          <span title={weather.label} className="sb-weather">{weather.icon} {weather.temperature}</span>
          <span title="房间内人数" className="sb-hud-count"><Users size={16}/><strong>{residents.length}</strong> / {CHARACTER_ROSTER.length}</span>
        </div>
        <button type="button" className="sb-icon-button sb-search-trigger" aria-label="检索" title="检索 (Ctrl+K)" onClick={onSearch}><Search size={20}/></button>
        <button type="button" className="sb-icon-button" aria-label="营地菜单" title="营地菜单" onClick={onMenu}><Menu size={22}/></button>
      </header>
      <div className="sb-room-navigation">
        <nav className="sb-room-tabs" aria-label="房间切换">
          <button type="button" className="sb-room-overview" onClick={() => setPane('rooms')} title="据点总览" aria-label="据点总览"><House size={17}/></button>
          {roomGroups.map(({ id, members }) => <button type="button" key={id} aria-current={id === room ? 'page' : undefined} onClick={() => enterRoom(id)}>
            {ROOMS[id].short}<small aria-label={members.length + ' 位成员'}>{members.length}</small>
          </button>)}
        </nav>
        <ObservationClock {...{ observation, clockMode, onClockMode, onPreviewMinute }}/>
        {latest ? <Link className="sb-chronicle-pulse" to={latest.route} title={latest.title}><Sparkles size={15}/><span>{latest.title}</span></Link> : null}
      </div>
    </> : null}

    <Cutaway key={room} room={room} residents={residents.length} highlight={hotspots}>
      {!pure ? HOTSPOTS.map(({ label, Icon, to }, index) => {
        const [x, y] = info.hotspots[index];
        const style = { left: x + '%', top: y + '%' } as CSSProperties;
        const decoration = <><span className="sb-hotspot-icon"><Icon size={19} /></span><span className="sb-hotspot-label">{label}</span></>;
        return to ? <Link className="sb-hotspot" key={label} style={style} to={to} aria-label={label}>{decoration}</Link>
          : <button type="button" className="sb-hotspot" key={label} style={style} onClick={onAudio} aria-label={label}
              aria-pressed={audioPlaying}>{decoration}</button>;
      }) : null}
      {residents.map(({ character, routine }, index) => <RoomWalker key={character.id} character={character} index={index} count={residents.length}
        tick={tick} audio={audioPlaying} pure={pure} routine={routine} sleeping={routineIsAsleep(routine.act, observation.minute)}/>)}
    </Cutaway>

    {!pure ? <>
      <div className="sb-base-footer">
        <section className="sb-operator" aria-label="房间实况">
          <p className="sb-room-lore-line">{info.name} <span>·</span> {info.lore}</p>
          <div className="sb-operator-title">
            <div>{observation.preview ? '时段观测' : '实时观测'} <span>·</span> 驻留成员 {residents.length} / {CHARACTER_ROSTER.length}</div>
            <span className="sb-room-weather" title={weather.label}>{weather.icon} {weather.temperature}</span>
          </div>
          {residents.length ? <div className="sb-operator-strip">
            {residents.map(({ character, routine }) => <button type="button" key={character.id} className="sb-portrait" title={character.nameZh}
              aria-label={character.nameZh} onClick={() => onInspect(character, routine)} style={{ '--member': character.colors.accent } as CSSProperties}>
              <Portrait character={character}/></button>)}
          </div> : <div className="sb-empty-room" aria-live="polite">
            <span><span className="sb-live-dot"/> 当前时段无人驻留 · 静谧观测中</span>
            <div>{roomGroups.filter(group => group.members.length > 0).map(({ id, members }) =>
              <button type="button" key={id} onClick={() => enterRoom(id)}>{ROOMS[id].short} · {members.length}</button>)}</div>
          </div>}
        </section>
      </div>
      <aside className="sb-action-rail" aria-label="据点操作">
        <button type="button" onClick={() => setPane('info')}><Info size={22}/><span>设施信息</span></button>
        <button type="button" onClick={() => setPane('residents')}><Users size={22}/><span>实况分布</span></button>
        <button type="button" onClick={() => setHotspots(value => !value)} aria-pressed={hotspots}><LocateFixed size={22}/><span>互动热点</span></button>
        <button type="button" onClick={onAudio} aria-pressed={audioPlaying}>{audioPlaying ? <Volume2 size={22}/> : <VolumeX size={22}/>}<span>声音 BGM</span></button>
        <button type="button" className="sb-rail-menu" onClick={onMenu}><Menu size={22}/><span>营地菜单</span></button>
      </aside>
    </> : null}
    <button type="button" className="sb-pure sb-icon-button" onClick={() => setPure(value => !value)} aria-pressed={pure}
      aria-label={pure ? '显示界面' : '纯净观景'} title={pure ? '显示界面' : '纯净观景'}>{pure ? <EyeOff size={25}/> : <Eye size={25}/>}</button>

    {pane ? <Modal title={paneTitle} className="sb-modal" onClose={() => setPane(undefined)}>
      <header><h2>{paneTitle}</h2></header>
      {pane === 'info' ? <div className="sb-room-lore">
        <p className="sb-kicker">{info.label}</p><h3>{info.name}</h3><p>{info.lore}</p>
        <Link to="/world">翻阅世界书 <ArrowUpRight size={17}/></Link>
      </div> : null}
      {pane === 'rooms' ? <div className="sb-room-index">
        {roomGroups.map(({ id, members }) => <button type="button" key={id} onClick={() => { enterRoom(id); setPane(undefined); }}>
          <strong>{ROOMS[id].label}</strong><span>{ROOMS[id].name}</span><small>{members.length} 位成员</small>
        </button>)}
      </div> : null}
      {pane === 'residents' ? <div className="sb-distribution">
        <p className="sb-kicker">{observation.clockLabel} · {located.length} 位成员</p>
        {distribution.filter(group => group.members.length).map(({ label, members }) => <section key={label}>
          <h3>{label} <small>{members.length}</small></h3>
          <ul>{members.map(({ character, routine }) => <li key={character.id}>
            <button type="button" onClick={() => follow(character, routine)}>
              <Portrait character={character}/>
              <span className="sb-distribution-copy">
                <span><strong>{character.nameZh}</strong><small>{routine.room ? ROOMS[routine.room].short : routine.loc}</small></span>
                <span className="sb-distribution-action">{routine.act}</span>
              </span>
              <ArrowRight size={16} aria-hidden="true"/>
            </button>
          </li>)}</ul>
        </section>)}
      </div> : null}
    </Modal> : null}
  </main>;
}

