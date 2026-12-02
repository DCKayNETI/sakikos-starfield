import { ATMOSPHERE, BONDS, getRailTrack, getTrainPositions, ISO_BUILDINGS, KANDA_RIVER, RAIL_ROUTES,
  type MapPair, type Point, type RoutineEntry, type SandboxParticles, type WeatherType } from '../../data/sandboxData';
import type { CharacterId } from '../../data/characters';
import { MAP_LANDMARKS, ROOMS, roomForLandmark, type Observation } from './model';

export const WORLD_WIDTH = 1640;
export const WORLD_HEIGHT = 1000;

// Alpha bounds in the supplied 512 px images, measured from the visible miniature.
// The cropped width is in world units and the bottom edge rests on the landmark coordinate.
export const LANDMARK_BUILDINGS: Readonly<Record<string, {
  file: string; width: number; crop: readonly [left: number, top: number, width: number, height: number];
}>> = {
  lm_ring: { file: 'ring', width: 118, crop: [65, 51, 382, 410] },
  lm_haneoka: { file: 'haneoka', width: 113, crop: [47, 51, 417, 410] },
  lm_tsukinomori: { file: 'tsukinomori', width: 118, crop: [40, 85, 432, 376] },
  lm_hanasakigawa: { file: 'hanasakigawa', width: 108, crop: [53, 51, 405, 410] },
  lm_stellar_hall: { file: 'stellar', width: 109, crop: [51, 51, 409, 410] },
  lm_mejiro: { file: 'mejiro', width: 103, crop: [40, 95, 432, 366] },
  lm_shinjuku: { file: 'shinjuku', width: 100, crop: [72, 51, 367, 410] },
  lm_asukayama: { file: 'asukayama', width: 98, crop: [44, 51, 423, 410] },
};

export const MAP_BUILDING_BOUNDS = MAP_LANDMARKS.reduce<Bounds>((bounds, { id, x, y }) => {
  const building = LANDMARK_BUILDINGS[id];
  if (!building) return bounds;
  const half = building.width / 2 + 8;
  const height = building.width * building.crop[3] / building.crop[2];
  return {
    left: Math.min(bounds.left, x - half), right: Math.max(bounds.right, x + half),
    top: Math.min(bounds.top, y - height), bottom: Math.max(bounds.bottom, y + 24),
  };
}, { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity });

type Bounds = { left: number; right: number; top: number; bottom: number };
const overlaps = (a: Bounds, b: Bounds) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

/** Sprite footprints use CSS pixels so expanding or shrinking the atlas keeps the lettering clear. */
export function arrangeMapParty(members: readonly CharacterId[], routines: Readonly<Record<CharacterId, RoutineEntry>>,
  scale: number, compact: boolean, overviewWidth?: number) {
  const overview = overviewWidth !== undefined;
  const height = overview ? 38 : compact ? 54 : 73;
  const halfWidth = overview ? 19 : compact ? 27 : 35;
  const footprint = ({ x, y }: Point): Bounds => ({ left: x - halfWidth, right: x + halfWidth, top: y - height, bottom: y + 13 });
  const occupied = MAP_LANDMARKS.flatMap(landmark => {
    const x = landmark.x * scale;
    const y = landmark.y * scale;
    const base = roomForLandmark(landmark.id);
    const building = LANDMARK_BUILDINGS[landmark.id];
    const label = base ? ROOMS[base].label : landmark.name;
    const halfLabel = base ? (overview ? 36 : compact ? 45 : 55) : compact && !building ? 10
      : Math.min(64, label.length * (overview ? 5 : 6) + 5);
    if (!building) return [{ left: x - halfLabel, right: x + halfLabel, top: y - 10, bottom: y + (compact ? 11 : 28) }];
    const half = building.width * scale / 2 + 4;
    const altitude = building.width * scale * building.crop[3] / building.crop[2];
    return [
      { left: x - half, right: x + half, top: y - altitude - 3, bottom: y + 5 },
      { left: x - halfLabel, right: x + halfLabel, top: y + 5, bottom: y + (overview ? 22 : 29) },
    ];
  });
  const groups = new Map<string, { center: Point; members: CharacterId[] }>();
  for (const id of members) {
    const { room, ox, oy } = routines[id];
    const nearby = MAP_LANDMARKS.find(landmark => landmark.id === (room ? ROOMS[room].landmark : ''))
      ?? MAP_LANDMARKS.reduce<(typeof MAP_LANDMARKS)[number] | undefined>((nearest, landmark) => {
        const distance = Math.hypot(landmark.x - ox, landmark.y - oy);
        return distance <= 72 && (!nearest || distance < Math.hypot(nearest.x - ox, nearest.y - oy)) ? landmark : nearest;
      }, undefined);
    const key = nearby?.id ?? id;
    const group = groups.get(key) ?? { center: { x: (nearby?.x ?? ox) * scale, y: (nearby?.y ?? oy) * scale }, members: [] };
    group.members.push(id);
    groups.set(key, group);
  }
  const settled = new Map<CharacterId, Point>();
  const overviewCenter = (MAP_BUILDING_BOUNDS.left + MAP_BUILDING_BOUNDS.right) * scale / 2;
  const leftEdge = overview ? overviewCenter - overviewWidth / 2 + 3 : 0;
  const rightEdge = overview ? overviewCenter + overviewWidth / 2 - 3 : WORLD_WIDTH * scale;
  const inBounds = ({ x, y }: Point) => x >= leftEdge + halfWidth && x <= rightEdge - halfWidth
    && y >= height - (overview ? 62 : 0) && y <= WORLD_HEIGHT * scale - 16;
  const isFree = (point: Point, other: Bounds[]) => {
    const bounds = footprint(point);
    return !occupied.some(box => overlaps(box, bounds)) && !other.some(box => overlaps(box, bounds));
  };

  for (const [landmark, { center, members: group }] of [...groups.entries()].sort((a, b) => b[1].members.length - a[1].members.length)) {
    const partySize = group.length;
    let spots = partySize === 1 && inBounds(center) && isFree(center, []) ? [center] : undefined;
    if (landmark === ROOMS.ring.landmark && partySize > 2) {
      const ring = LANDMARK_BUILDINGS[landmark]!;
      const altitude = ring.width * scale * ring.crop[3] / ring.crop[2];
      // The portrait overview has space over RiNG. At full size, seat the group below the marquee.
      const direction = overview ? -1 : 1;
      const wingDepth = overview ? altitude + height + 14 : height + 4;
      for (const extra of [0, 10, 22, 38]) {
        if (spots) break;
        for (const shift of [0, 12, 24, -12, -24]) {
          const crescent = group.map((_, i) => {
            const offset = i - (partySize - 1) / 2;
            const arc = Math.sqrt(1 - (offset / ((partySize - 1) / 2)) ** 2);
            return {
              x: center.x + shift + offset * (2 * halfWidth + 3),
              y: center.y + direction * (wingDepth + extra + height * .64 * arc),
            };
          });
          if (crescent.every(point => inBounds(point) && isFree(point, []))) {
            spots = crescent;
            break;
          }
        }
      }
    }
    const preferBelow = center.y < 310 * scale || landmark === ROOMS.ring.landmark && partySize > 1;
    const startBearing = preferBelow ? Math.PI : 0;
    const bearings = [0, .28, -.28, .64, -.64, 1.16, -1.16, Math.PI, 2.24, -2.24];
    for (const extraDepth of [0, 12, 26, 47]) {
      if (spots) break;
      for (const turn of bearings) {
        const bearing = startBearing + turn;
        const sin = Math.sin(bearing);
        const cos = Math.cos(bearing);
        const assigned: Point[] = [];
        for (let i = 0; i < partySize; i++) {
          const offset = i - (partySize - 1) / 2;
          const horizontal = offset * (2 * halfWidth + 3);
          const arc = partySize === 1 ? 0 : Math.sqrt(1 - (offset / ((partySize - 1) / 2)) ** 2);
          const depth = height + (preferBelow ? 7 : 14) + extraDepth + height * .64 * arc;
          const point = {
            x: center.x + horizontal * cos + depth * sin,
            y: center.y + horizontal * sin - depth * cos,
          };
          if (!inBounds(point) || !isFree(point, assigned.map(footprint))) break;
          assigned.push(point);
        }
        if (assigned.length === partySize) { spots = assigned; break; }
      }
    }
    group.forEach((id, index) => {
      let point = spots?.[index];
      // Densely neighboring sites can block an entire crescent. Take the closest open place on an expanding ring.
      for (let slot = 0; !point; slot++) {
        const radius = 55 + Math.floor(slot / 16) * 20;
        const angle = slot * Math.PI / 8;
        const candidate = { x: center.x + radius * Math.sin(angle), y: center.y - radius * Math.cos(angle) };
        if ((inBounds(candidate) || slot >= 240) && isFree(candidate, [])) point = candidate;
      }
      occupied.push(footprint(point));
      settled.set(id, { x: point.x / scale, y: point.y / scale });
    });
  }
  return settled;
}

function polyline(ctx: CanvasRenderingContext2D, points: readonly MapPair[]) {
  ctx.beginPath();
  const first = points[0];
  if (!first) return;
  ctx.moveTo(...first);
  for (const point of points.slice(1)) ctx.lineTo(...point);
}

function arc(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
}

function drawWater(ctx: CanvasRenderingContext2D, time: number) {
  const [start, a, b, end] = KANDA_RIVER.curve;
  function river(offset = 0) {
    ctx.beginPath(); ctx.moveTo(start[0], start[1] + offset);
    ctx.bezierCurveTo(a[0], a[1] + offset, b[0], b[1] + offset, end[0], end[1] + offset);
  }
  for (const { width, color } of KANDA_RIVER.strokes) {
    river(); ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke();
  }
  for (const { offsetY, width, color, dash, speed } of KANDA_RIVER.currents) {
    river(offsetY); ctx.lineWidth = width; ctx.strokeStyle = color; ctx.setLineDash([...dash]); ctx.lineDashOffset = time * speed * .05; ctx.stroke();
  }
  ctx.setLineDash([]);
}

function drawTransit(ctx: CanvasRenderingContext2D, time: number, scenario: Observation['scenario']) {
  for (const route of Object.values(RAIL_ROUTES)) {
    const { segments, stations } = getRailTrack(route);
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(...stations[0]!);
    for (const { curve: [, a, b, end] } of segments) ctx.bezierCurveTo(...a, ...b, ...end);
    if (!route.tram) ctx.closePath();
    ctx.lineWidth = route.track.width + 13;
    ctx.strokeStyle = route.track.glow;
    ctx.stroke();
    ctx.strokeStyle = route.track.color;
    ctx.lineWidth = route.track.width;
    ctx.shadowColor = route.track.color;
    ctx.shadowBlur = 8;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.lineWidth = route.track.width - 3;
    ctx.strokeStyle = '#10252e';
    ctx.stroke();
    ctx.lineWidth = .9;
    ctx.strokeStyle = route.track.accent + 'ac';
    ctx.setLineDash([1, 8]); ctx.stroke(); ctx.setLineDash([]);
    for (const [x, y] of stations) {
      arc(ctx, x, y, 6.4); ctx.fillStyle = '#132732'; ctx.fill();
      ctx.shadowColor = route.track.accent; ctx.shadowBlur = 9;
      ctx.strokeStyle = route.track.accent; ctx.lineWidth = 1.5; ctx.stroke();
      arc(ctx, x, y, 2.2); ctx.fillStyle = route.track.accent; ctx.fill();
    }
    ctx.restore();
  }
  for (const route of Object.values(RAIL_ROUTES)) {
    const seconds = time * .001;
    const tramPeriod = seconds % (route.cycleSeconds * 2);
    const night = scenario === 'late_night_sleep';
    const returning = route.tram && !night && tramPeriod >= route.cycleSeconds;
    const elapsed = route.tram ? Math.min(route.cycleSeconds - .0001, returning ? 2 * route.cycleSeconds - tramPeriod : tramPeriod) : seconds;
    const train = getTrainPositions(route, elapsed, scenario);
    for (let i = train.length - 1; i >= 0; i--) {
      const { x, y, angle } = train[i]!;
      const car = route.cars[i]!;
      const nose = car.length / 2;
      ctx.save(); ctx.translate(x, y); ctx.rotate(angle + (returning ? Math.PI : 0));
      if (i === 0 && !night) {
        const beam = ctx.createLinearGradient(nose, 0, nose + 49, 0);
        beam.addColorStop(0, '#fff2b8bb'); beam.addColorStop(.52, '#ffe99948'); beam.addColorStop(1, '#ffe99900');
        polyline(ctx, [[nose - 1, -4], [nose + 49, -16], [nose + 49, 16], [nose - 1, 4]]);
        ctx.fillStyle = beam; ctx.fill();
      }
      ctx.fillStyle = car.bodyColor; ctx.shadowBlur = 12; ctx.shadowColor = route.track.accent;
      ctx.beginPath(); ctx.roundRect(-nose, -car.width / 2, car.length, car.width, car.cornerRadius);
      ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = route.stripe; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = night ? route.nightWindow : route.window;
      for (let j = -1; j <= 1; j++) ctx.fillRect(j * 6 - 2.4, -2.4, 4.8, 4.8);
      if (i === 0 && !night) {
        ctx.fillRect(nose - 3, -4.5, 2, 2.6); ctx.fillRect(nose - 3, 1.9, 2, 2.6);
      }
      ctx.restore();
    }
  }
}

function drawLandmarkGround(ctx: CanvasRenderingContext2D, time: number) {
  ctx.save();
  for (const { id, x, y } of MAP_LANDMARKS) {
    const building = LANDMARK_BUILDINGS[id];
    if (!building) continue;
    const radius = building.width * .59;
    ctx.save();
    ctx.translate(x, y - 6);
    ctx.scale(1, .30);
    const shadow = ctx.createRadialGradient(0, 0, radius * .22, 0, 0, radius);
    shadow.addColorStop(0, '#080c20d9');
    shadow.addColorStop(.68, '#231e46c9');
    shadow.addColorStop(.84, '#a47c494f');
    shadow.addColorStop(1, '#aa875400');
    arc(ctx, 0, 0, radius);
    ctx.fillStyle = shadow;
    ctx.fill();
    ctx.restore();

    if (!roomForLandmark(id)) continue;
    const pulse = .78 + .22 * Math.sin(time / 800 + x / 200);
    const rx = radius * .89;
    const ry = rx * .33;
    ctx.globalAlpha = pulse;
    ctx.shadowColor = '#efbf68';
    ctx.shadowBlur = 9 * pulse;
    ctx.beginPath(); ctx.ellipse(x, y - 6, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#ebc37f'; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.ellipse(x, y - 6, rx + 4, ry + 3, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#daba827d'; ctx.lineWidth = .9;
    ctx.setLineDash([1, 5]); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawTerrain(ctx: CanvasRenderingContext2D) {
  for (const { x, y, w, d, h, color } of ISO_BUILDINGS) {
    polyline(ctx, [[x, y], [x + w, y - d * .5], [x + w, y - d * .5 - h], [x, y - h]]);
    ctx.closePath(); ctx.fillStyle = '#182033'; ctx.fill(); ctx.strokeStyle = color + '60'; ctx.lineWidth = 1; ctx.stroke();
    polyline(ctx, [[x, y - h], [x + w, y - d * .5 - h], [x + w - d, y - d - h], [x - d, y - d * .5 - h]]);
    ctx.closePath(); ctx.fillStyle = '#26364a'; ctx.fill(); ctx.stroke();
    polyline(ctx, [[x, y], [x - d, y - d * .5], [x - d, y - d * .5 - h], [x, y - h]]);
    ctx.closePath(); ctx.fillStyle = '#111724'; ctx.fill(); ctx.stroke();
    ctx.fillStyle = color + '64';
    for (let i = 12; i < h - 8; i += 12) ctx.fillRect(x + 7, y - d * .3 - i, w - 14, 1.4);
  }
}

function drawWeather(ctx: CanvasRenderingContext2D, time: number, weather: WeatherType, particles: SandboxParticles) {
  if (weather === 'stars') {
    for (const { x, y, baseR, phase, speed, isGold } of particles.starPoints) {
      ctx.globalAlpha = .32 + .25 * Math.sin(time * speed * .06 + phase);
      ctx.fillStyle = isGold ? '#e9c782' : '#e5eefa'; arc(ctx, x, y, baseR); ctx.fill();
    }
    for (const star of particles.shootingStars) if (star.cooldown === 0 && star.alpha > 0) {
      ctx.globalAlpha = star.alpha;
      polyline(ctx, [[star.x, star.y], [star.x - Math.sign(star.vx) * star.len, star.y - 26]]);
      ctx.strokeStyle = '#e8d0a7'; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }
  if (weather === 'rain') {
    for (const { x, y, len, alpha } of particles.rainDrops) {
      ctx.globalAlpha = alpha * .74; polyline(ctx, [[x, y], [x + 4, y + len]]);
      ctx.strokeStyle = '#b8d4e5'; ctx.lineWidth = 1.1; ctx.stroke();
    }
    for (const { x, y, r, alpha } of particles.riverRipples) {
      ctx.globalAlpha = alpha * .7; ctx.strokeStyle = '#b6d2de';
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.5, r * .48, 0, 0, 2 * Math.PI); ctx.stroke();
    }
  }
  if (weather === 'clear') {
    ctx.fillStyle = '#dbc584'; ctx.globalAlpha = 0.52;
    for (const { x, y, size, rot } of particles.sunLeaves) {
      ctx.beginPath(); ctx.ellipse(x, y, size, size * .52, rot, 0, 2 * Math.PI); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

export function paintMap(ctx: CanvasRenderingContext2D, config: {
  time: number; minute: number; scenario: Observation['scenario']; weather: WeatherType;
  terrain: boolean; bonds: boolean; positions: Map<CharacterId, Point>; hasArt: boolean;
  particles: SandboxParticles; viewport: Bounds; reduceMotion: boolean;
}) {
  const { minute, scenario, weather, hasArt, terrain, bonds, positions, time, particles, viewport, reduceMotion } = config;
  const daylight = Math.max(0, Math.sin((minute - 345) * Math.PI / 780));
  const dawn = Math.max(0, 1 - Math.abs(minute - 375) / 135);
  const dusk = Math.max(0, 1 - Math.abs(minute - 1050) / 150);
  if (!hasArt) {
    const sky = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
    for (const [offset, color] of ATMOSPHERE.sky[daylight > .25 ? 'day' : dusk > .4 ? 'twilight' : 'night']) sky.addColorStop(offset, color);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    drawWater(ctx, time);
  }
  const skyWash = ctx.createLinearGradient(0, 0, WORLD_WIDTH * .38, WORLD_HEIGHT);
  skyWash.addColorStop(0, `rgba(106,167,198,${daylight * .27})`);
  skyWash.addColorStop(.58, `rgba(235,157,127,${Math.max(dusk * .29, dawn * .23)})`);
  skyWash.addColorStop(1, `rgba(4,8,26,${.46 - .35 * Math.max(daylight, dusk, dawn) + (weather === 'rain' ? .17 : 0)})`);
  ctx.fillStyle = skyWash; ctx.fillRect(viewport.left, viewport.top, viewport.right - viewport.left, viewport.bottom - viewport.top);
  if (terrain) {
    ctx.globalAlpha = hasArt ? .65 : 1;
    drawTerrain(ctx);
    ctx.globalAlpha = 1;
  }
  if (bonds) for (const { from, to, color } of BONDS) {
    const a = positions.get(from); const b = positions.get(to);
    if (!a || !b) continue;
    const bend = { x: (a.x + b.x) / 2, y: Math.min(a.y, b.y) - 32 };
    const gradient = ctx.createLinearGradient(a.x, a.y, b.x, b.y + .01);
    gradient.addColorStop(0, '#edca8ab3'); gradient.addColorStop(.48, '#a2d1f0c4'); gradient.addColorStop(1, color + '8a');
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(bend.x, bend.y, b.x, b.y);
    ctx.strokeStyle = gradient; ctx.lineWidth = 1.1; ctx.stroke();
    const t = (time / 3100 + from.length * .19) % 1;
    const u = 1 - t;
    arc(ctx, u * u * a.x + 2 * u * t * bend.x + t * t * b.x, u * u * a.y + 2 * u * t * bend.y + t * t * b.y, 2.1);
    ctx.fillStyle = '#f9dea8'; ctx.fill();
  }
  drawTransit(ctx, time, scenario);
  drawLandmarkGround(ctx, reduceMotion ? 0 : time);
  drawWeather(ctx, time, weather, particles);
}
