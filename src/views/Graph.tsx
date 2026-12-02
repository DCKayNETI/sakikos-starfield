import { forceCollide, forceLink, forceManyBody, forceSimulation, forceX, forceY, type SimulationLinkDatum, type SimulationNodeDatum } from 'd3-force';
import { ArrowUpRight, Crosshair, Minus, Plus, Search, X } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { CHARACTER_ROSTER } from '../data/characters';
import graphData from '../generated/graph-data.json';
import { asset } from '../ui';
import '../styles/graph.css';

type NodeType = 'page' | 'character' | 'band' | 'landmark';
type GraphNode = SimulationNodeDatum & {
  id: string;
  label: string;
  type: NodeType;
  route: string;
  avatar?: string;
  color?: string;
};
type GraphEdge = SimulationLinkDatum<GraphNode> & { source: GraphNode; target: GraphNode };
type Point = { x: number; y: number };
type Camera = Point & { scale: number };
type BoardLayout = {
  width: number;
  height: number;
  point: { page: Point; landmark: Point; band: Record<string, Point> };
  spacing: number;
};

const TYPES: Record<NodeType, { label: string; radius: number }> = {
  page: { label: '文献', radius: 7 },
  character: { label: '成员', radius: 19 },
  band: { label: '乐团', radius: 14 },
  landmark: { label: '地标', radius: 8 },
};
const WIDE: BoardLayout = {
  width: 1180, height: 660, spacing: 1,
  point: {
    page: { x: 570, y: 147 }, landmark: { x: 560, y: 489 },
    band: {
      'MyGO!!!!!': { x: 305, y: 278 }, 'Ave Mujica': { x: 788, y: 265 },
      sumimi: { x: 936, y: 407 }, CRYCHIC: { x: 522, y: 353 },
    },
  },
};
const COMPACT: BoardLayout = {
  width: 530, height: 740, spacing: 0.76,
  point: {
    page: { x: 260, y: 135 }, landmark: { x: 255, y: 579 },
    band: {
      'MyGO!!!!!': { x: 115, y: 306 }, 'Ave Mujica': { x: 409, y: 291 },
      sumimi: { x: 404, y: 457 }, CRYCHIC: { x: 230, y: 406 },
    },
  },
};
const MEMBERS_BY_ROUTE = new Map(CHARACTER_ROSTER.map(character => [`/members/${character.id}`, character]));
const CORE_LANDMARKS = new Map([
  ['landmark:lm_ring', 'Livehouse RiNG'], ['landmark:lm_haneoka', '羽丘'],
  ['landmark:lm_tsukinomori', '月之森'], ['landmark:lm_stellar_hall', 'Stellar Hall'],
  ['landmark:lm_mejiro', '目白'],
]);

function orbitalCenter(node: GraphNode, layout: BoardLayout): Point {
  const middle = { x: layout.width / 2, y: layout.height / 2 };
  if (node.type === 'band') return layout.point.band[node.label] ?? middle;
  if (node.type === 'character') {
    const character = MEMBERS_BY_ROUTE.get(node.route);
    return character ? layout.point.band[character.band] : middle;
  }
  return layout.point[node.type];
}

function buildPlot(layout: BoardLayout) {
  const nodes = (graphData.nodes as GraphNode[]).map(node => ({ ...node }));
  const byId = new Map(nodes.map(node => [node.id, node]));
  const neighbors = new Map(nodes.map(node => [node.id, new Set<string>()]));
  const edges = graphData.edges.flatMap(({ source, target }) => {
    const from = byId.get(source);
    const to = byId.get(target);
    if (!from || !to || from === to || neighbors.get(source)?.has(target)) return [];
    neighbors.get(source)?.add(target);
    neighbors.get(target)?.add(source);
    return [{ source: from, target: to }];
  });
  const anchors = new Map(nodes.map(node => [node.id, orbitalCenter(node, layout)]));
  const coordinate = (axis: keyof Point) => (node: GraphNode) => anchors.get(node.id)![axis];
  const anchorStrength = (node: GraphNode) => (node.type === 'band' ? 0.22 : 0.09) / layout.spacing;
  forceSimulation(nodes)
    .force('x', forceX(coordinate('x')).strength(anchorStrength))
    .force('y', forceY(coordinate('y')).strength(anchorStrength))
    .force('charge', forceManyBody<GraphNode>().strength(node => (node.type === 'character' ? -185 : -110) * layout.spacing))
    .force('clearance', forceCollide<GraphNode>().radius(node => TYPES[node.type].radius + 15 * layout.spacing).iterations(3))
    .force('links', forceLink<GraphNode, GraphEdge>(edges).distance(112 * layout.spacing).strength(0.055))
    .stop()
    .tick(230);

  return { nodes, edges, neighbors };
}

const WIDE_PLOT = buildPlot(WIDE);
const COMPACT_PLOT = buildPlot(COMPACT);
const STARS = Array.from({ length: 180 }, (_, index) => ({
  x: ((index * 2411 + 313) % 6143) / 61.43,
  y: ((index * index * 541 + 3491 * index + 1021) % 6151) / 61.51,
  radius: index % 23 === 0 ? 1.8 : 0.55 + index % 4 * 0.21,
  opacity: 0.14 + (index % 8) * 0.06,
}));

function cameraWithZoom(camera: Camera, factor: number, origin: Point): Camera {
  const scale = Math.max(0.23, Math.min(camera.scale * factor, 3.5));
  const ratio = scale / camera.scale;
  return {
    scale,
    x: origin.x - (origin.x - camera.x) * ratio,
    y: origin.y - (origin.y - camera.y) * ratio,
  };
}

function labelFor(node: GraphNode) {
  return node.label.length > 16 ? `${node.label.slice(0, 15)}…` : node.label;
}

function searchText(node: GraphNode) {
  const character = node.type === 'character' ? MEMBERS_BY_ROUTE.get(node.route) : undefined;
  return [node.label, node.route, ...(character?.aliases ?? [])].join(' ').normalize('NFKC').toLocaleLowerCase();
}

function GraphNodeGlyph({ node, clipId }: { node: GraphNode; clipId: string }) {
  const { radius } = TYPES[node.type];
  if (node.type === 'character') return <>
    <circle className="star-chart__halo" r={radius + 5} />
    <circle className="star-chart__portrait" r={radius} />
    <text className="star-chart__initial" y="4">{node.label.slice(0, 1)}</text>
    {node.avatar && <>
      <clipPath id={clipId}><circle r={radius - 1.2} /></clipPath>
      <image href={asset(node.avatar)} x={-radius} y={-radius} width={radius * 2} height={radius * 2} clipPath={`url(#${clipId})`} />
    </>}
    <circle className="star-chart__portrait-rim" r={radius} />
  </>;
  if (node.type === 'band') return <>
    <circle className="star-chart__halo" r={radius + 8} />
    <path className="star-chart__band" d="M0,-14 L6,-6 L14,0 L6,6 L0,14 L-6,6 L-14,0 L-6,-6 Z" />
    <circle className="star-chart__star" r="2.4" />
  </>;
  if (node.type === 'landmark') return <>
    <path className="star-chart__landmark" d="M-7,-7 H7 V7 H-7 Z" transform="rotate(45)" />
    <path className="star-chart__landmark-mark" d="M-4,0 H4 M0,-4 V4" />
  </>;
  return <>
    <circle className="star-chart__archive" r={radius} />
    <circle className="star-chart__star" r="2.4" />
  </>;
}

export default function Graph() {
  const navigate = useNavigate();
  const scope = useId().replace(/:/g, '');
  const viewport = useRef<SVGSVGElement>(null);
  const drag = useRef<{ pointer: number; start: Point; camera: Camera } | null>(null);
  const searchField = useRef<HTMLInputElement>(null);
  const openNode = useRef<HTMLButtonElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [camera, setCamera] = useState<Camera | null>(null);
  const [query, setQuery] = useState('');
  const [hovered, setHovered] = useState<GraphNode | null>(null);
  const [focused, setFocused] = useState<GraphNode | null>(null);
  const [pinned, setPinned] = useState<GraphNode | null>(null);
  const [panning, setPanning] = useState(false);
  const [enabled, setEnabled] = useState<ReadonlySet<NodeType>>(() => new Set(Object.keys(TYPES) as NodeType[]));
  const isCompact = size.width < 650;
  const layout = isCompact ? COMPACT : WIDE;
  const plot = isCompact ? COMPACT_PLOT : WIDE_PLOT;
  const normalized = query.trim().normalize('NFKC').toLocaleLowerCase();
  const matched = useMemo(() => normalized ? plot.nodes.filter(node => enabled.has(node.type) && searchText(node).includes(normalized)) : [], [enabled, normalized, plot]);
  const matchIds = useMemo(() => new Set(matched.map(node => node.id)), [matched]);
  const current = [hovered, focused, pinned].find(node => node && enabled.has(node.type)) ?? null;
  const neighbors = current ? plot.neighbors.get(current.id) : undefined;
  const middle = { x: layout.width / 2, y: layout.height / 2 };
  const center = { x: size.width / 2, y: size.height * (isCompact ? 0.55 : 0.57) };
  const availableWidth = size.width - (isCompact ? 52 : 0);
  const availableHeight = size.height - (isCompact ? 192 : 126);
  const fitScale = Math.max(0.23, Math.min(availableWidth / layout.width, availableHeight / layout.height, 1.35));
  const initialCamera: Camera = {
    x: center.x - middle.x * fitScale,
    y: center.y - middle.y * fitScale,
    scale: fitScale,
  };
  const activeCamera = camera ?? initialCamera;

  useEffect(() => {
    const svg = viewport.current;
    if (!svg) return;
    const observer = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
      setCamera(null);
      setHovered(null);
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const svg = viewport.current;
    if (!svg || !size.width) return;
    function handleWheel(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      const bounds = svg!.getBoundingClientRect();
      const origin = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
      const delta = Math.max(-240, Math.min(event.deltaY, 240));
      setCamera(previous => cameraWithZoom(previous ?? initialCamera, Math.exp(-delta * 0.0025), origin));
    }
    svg.addEventListener('wheel', handleWheel, { passive: false });
    return () => svg.removeEventListener('wheel', handleWheel);
  }, [size.width, initialCamera.x, initialCamera.y, initialCamera.scale]);

  function zoom(factor: number) {
    setCamera(previous => cameraWithZoom(previous ?? initialCamera, factor, center));
  }

  function reset() {
    setCamera(null);
    setPinned(null);
  }

  function centerNode(node: GraphNode) {
    const scale = Math.max(activeCamera.scale, 0.95);
    setCamera({ x: center.x - (node.x ?? 0) * scale, y: center.y - (node.y ?? 0) * scale, scale });
    setPinned(node);
    requestAnimationFrame(() => openNode.current?.focus());
  }

  function startPan(event: PointerEvent<SVGSVGElement>) {
    if (event.button !== 0 || (event.target as Element).closest('[data-graph-node]')) return;
    drag.current = { pointer: event.pointerId, start: { x: event.clientX, y: event.clientY }, camera: activeCamera };
    event.currentTarget.setPointerCapture(event.pointerId);
    setPanning(true);
  }

  function movePan(event: PointerEvent<SVGSVGElement>) {
    const movement = drag.current;
    if (movement?.pointer !== event.pointerId) return;
    setCamera({
      scale: movement.camera.scale,
      x: movement.camera.x + event.clientX - movement.start.x,
      y: movement.camera.y + event.clientY - movement.start.y,
    });
  }

  function finishPan(event: PointerEvent<SVGSVGElement>) {
    if (drag.current?.pointer !== event.pointerId) return;
    drag.current = null;
    setPanning(false);
  }

  function handleChartKeys(event: KeyboardEvent<SVGSVGElement>) {
    if (event.target !== event.currentTarget) return;
    const movement: Record<string, Point> = { ArrowUp: { x: 0, y: 45 }, ArrowDown: { x: 0, y: -45 }, ArrowLeft: { x: 45, y: 0 }, ArrowRight: { x: -45, y: 0 } };
    const offset = movement[event.key];
    if (offset) {
      event.preventDefault();
      setCamera(previous => {
        const view = previous ?? initialCamera;
        return { ...view, x: view.x + offset.x, y: view.y + offset.y };
      });
    }
    if (event.key === '+' || event.key === '=') zoom(1.2);
    if (event.key === '-') zoom(1 / 1.2);
    if (event.key === '0') reset();
  }

  function toggleType(type: NodeType) {
    setEnabled(previous => {
      const next = new Set(previous);
      if (next.has(type)) next.delete(type);
      else next.add(type);
      return next;
    });
  }

  function clearSearch() {
    setQuery('');
    setPinned(null);
    searchField.current?.focus();
  }

  return <main id="main" className="star-chart" aria-labelledby={`${scope}-heading`}>
    <svg
      className="star-chart__plane"
      data-panning={panning || undefined}
      ref={viewport}
      viewBox={size.width ? `0 0 ${size.width} ${size.height}` : undefined}
      role="group"
      aria-label="星盘画布。可用方向键平移，正负键缩放，零键复位。"
      tabIndex={0}
      onPointerDown={startPan}
      onPointerMove={movePan}
      onPointerUp={finishPan}
      onPointerCancel={finishPan}
      onLostPointerCapture={finishPan}
      onKeyDown={handleChartKeys}
    >
      <defs>
        <pattern id={`${scope}-grid`} width="64" height="64" patternUnits="userSpaceOnUse">
          <path className="star-chart__grid" d="M64 0 H0 V64" fill="none" />
          <circle cx="0" cy="0" r="1.4" className="star-chart__grid-pin" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${scope}-grid)`} aria-hidden="true" />
      {STARS.map((star, index) => <circle key={index} className="star-chart__background-star" cx={`${star.x}%`} cy={`${star.y}%`} r={star.radius} opacity={star.opacity} aria-hidden="true" />)}
      {size.width > 0 && <g transform={`translate(${activeCamera.x} ${activeCamera.y}) scale(${activeCamera.scale})`}>
        <g className="star-chart__orbits" aria-hidden="true" transform={`translate(${middle.x} ${middle.y})`}>
          <ellipse rx={layout.width * 0.45} ry={layout.height * 0.43} />
          <ellipse rx={layout.width * 0.41} ry={layout.height * 0.37} strokeDasharray="1 7" />
          <ellipse rx={layout.width * 0.31} ry={layout.height * 0.3} />
          <line x1={-layout.width * 0.47} x2={layout.width * 0.47} y1="0" y2="0" />
          <line y1={-layout.height * 0.44} y2={layout.height * 0.44} x1="0" x2="0" />
        </g>
        <g aria-hidden="true">
          {plot.edges.map(({ source, target }) => {
            if (!enabled.has(source.type) || !enabled.has(target.type)) return null;
            const connected = current?.id === source.id || current?.id === target.id;
            const matching = matchIds.has(source.id) || matchIds.has(target.id);
            const dim = current ? !connected : !!normalized && !matching;
            return <line
              className="star-chart__edge"
              data-lit={connected || (!current && matching) || undefined}
              data-dim={dim || undefined}
              key={`${source.id}|${target.id}`}
              x1={source.x} y1={source.y} x2={target.x} y2={target.y}
            />;
          })}
        </g>
        {plot.nodes.map((node, index) => {
          if (!enabled.has(node.type)) return null;
          const matching = matchIds.has(node.id);
          const active = current?.id === node.id;
          const neighboring = neighbors?.has(node.id);
          const dim = current ? !active && !neighboring : !!normalized && !matching;
          const coreName = CORE_LANDMARKS.get(node.id);
          const readable = active || matching || node.type === 'band' || node.type === 'character' || (coreName && activeCamera.scale > 0.85) || activeCamera.scale > 2.05;
          const labelOffset = isCompact && node.type === 'band' ? -TYPES[node.type].radius - 11 : TYPES[node.type].radius + 17;
          return <g key={node.id} transform={`translate(${node.x} ${node.y})`}><a
            className={`star-chart__node star-chart__node--${node.type}`}
            style={node.color ? { '--node-color': node.color } as CSSProperties : undefined}
            data-graph-node={node.id}
            data-dim={dim || undefined}
            data-active={active || matching || undefined}
            href={`#${node.route}`}
            tabIndex={normalized && !matching ? -1 : 0}
            aria-label={`${TYPES[node.type].label} ${node.label}`}
            onPointerEnter={event => { if (event.pointerType !== 'touch') setHovered(node); }}
            onPointerLeave={() => setHovered(previous => previous === node ? null : previous)}
            onFocus={() => setFocused(node)}
            onBlur={() => setFocused(previous => previous === node ? null : previous)}
            onClick={event => {
              if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
              event.preventDefault();
              navigate(node.route);
            }}
            onKeyDown={event => {
              if (event.key !== ' ') return;
              event.preventDefault();
              navigate(node.route);
            }}
          >
            <title>{node.label}</title>
            <circle className="star-chart__hit" r={TYPES[node.type].radius + 9} />
            <circle className="star-chart__focus-ring" r={TYPES[node.type].radius + 6} />
            <GraphNodeGlyph node={node} clipId={`${scope}-portrait-${index}`} />
            {readable && <text className="star-chart__label" y={labelOffset}>{!active && !matching && coreName ? coreName : labelFor(node)}</text>}
          </a></g>;
        })}
      </g>}
    </svg>

    <header className="star-chart__heading">
      <div className="star-chart__eyebrow">✧ <span>Celestial Bond Star-Chart</span></div>
      <h1 id={`${scope}-heading`}>羁绊星盘</h1>
    </header>

    <div className="star-chart__search">
      <form className="star-chart__query" role="search" onSubmit={event => {
        event.preventDefault();
        if (matched[0]) centerNode(matched[0]);
      }}>
        <Search size={17} aria-hidden="true" />
        <input ref={searchField} aria-label="检索星盘节点" placeholder="检索人物、乐团、档案或地标" value={query} onChange={event => {
          setQuery(event.target.value);
          setPinned(null);
        }} onKeyDown={event => { if (event.key === 'Escape') clearSearch(); }} />
        {!!query && <button aria-label="清除检索" type="button" onClick={clearSearch}><X size={16} /></button>}
      </form>
      {!!normalized && !pinned && <div className="star-chart__results" aria-label="星盘检索结果">
        {matched.length === 0 ? <p role="status">未找到匹配星点</p> : <ul>
          {matched.map(node => <li key={node.id}><button type="button" onClick={() => centerNode(node)}>
            <span>{node.label}</span><small>{TYPES[node.type].label}</small>
          </button></li>)}
        </ul>}
      </div>}
    </div>

    <div className="star-chart__view-tools" aria-label="星盘视角">
      <button type="button" aria-label="放大星盘" title="放大" onClick={() => zoom(1.26)}><Plus size={18} /></button>
      <button type="button" aria-label="缩小星盘" title="缩小" onClick={() => zoom(1 / 1.26)}><Minus size={18} /></button>
      <button type="button" aria-label="复位星盘" title="复位" onClick={reset}><Crosshair size={17} /></button>
    </div>

    {current && <aside className="star-chart__info" aria-label="星点详情">
      <div className="star-chart__info-meta"><span>{TYPES[current.type].label}</span><span>{neighbors?.size ?? 0} 条连线</span></div>
      <div className="star-chart__info-main">
        <strong>{current.label}</strong>
        <button ref={openNode} type="button" aria-label={`打开${current.label}`} title="打开" onClick={() => navigate(current.route)}><ArrowUpRight size={18} /></button>
      </div>
    </aside>}

    <footer className="star-chart__footer">
      <div className="star-chart__legend" aria-label="按节点类型筛选">
        {(Object.keys(TYPES) as NodeType[]).map(type => <button key={type} type="button" aria-pressed={enabled.has(type)} onClick={() => toggleType(type)}>
          <i className={`star-chart__swatch star-chart__swatch--${type}`} aria-hidden="true" /> {TYPES[type].label}
        </button>)}
      </div>
      <span className="star-chart__gesture">拖动星盘 · 滚轮缩放</span>
    </footer>
  </main>;
}
