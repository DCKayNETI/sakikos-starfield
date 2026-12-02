import { ATMOSPHERE, BONDS, BRIDGES, CONSTELLATION_LINES, DISTRICTS, getTrainPositions, ISO_BUILDINGS, KANDA_RIVER,
  MAP_COORDINATES, RAIL_ROUTES, STREET_LIGHTS, type MapPair, type Point, type RailRoute, type SandboxParticles, type WeatherType } from '../../data/sandboxData';
import type { CharacterId } from '../../data/characters';
import type { Observation } from './model';

export const WORLD_WIDTH = 1640;
export const WORLD_HEIGHT = 1000;

const rails: readonly RailRoute[] = [
  ...Object.values(RAIL_ROUTES),
  {
    stationPoints: [[418, 271], [565, 470], [840, 470], [1130, 735]],
    label: '地下铁', nightLabel: '地下铁·终电后', cycleSeconds: 64, phaseSeconds: 14,
    reverse: false, tram: false, track: { width: 2.4, color: '#d9b2e37d', glow: '#8fa7da24', accent: '#d9b2e3' },
    stripe: '#b994d0', window: '#e6d7ff', nightWindow: '#b994d06b',
    cars: [{ offset: 0, length: 17, width: 7, cornerRadius: 2.4, bodyColor: '#e9deef' }],
  },
];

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
  for (const { x, y, label } of BRIDGES) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.15);
    ctx.fillStyle = '#bca881'; ctx.fillRect(-8, -27, 16, 53);
    ctx.fillStyle = '#181925'; ctx.fillRect(-5, -27, 10, 53);
    ctx.restore();
    ctx.fillStyle = '#a8bbca'; ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText(label, x + 13, y + 34);
  }
}

function drawTransit(ctx: CanvasRenderingContext2D, time: number, scenario: Observation['scenario']) {
  for (const route of rails) {
    polyline(ctx, route.stationPoints);
    ctx.lineWidth = route.track.width + 8;
    ctx.strokeStyle = route.track.glow;
    ctx.stroke();
    ctx.lineWidth = route.track.width;
    ctx.strokeStyle = route.track.color;
    if (route === rails[2]) ctx.setLineDash([8, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
    for (const [x, y] of route.stationPoints) {
      arc(ctx, x, y, 6); ctx.fillStyle = '#101524'; ctx.fill();
      ctx.strokeStyle = route.track.accent; ctx.lineWidth = 1.25; ctx.stroke();
    }
    getTrainPositions(route, time * .001, scenario).forEach(({ x, y, angle }, i) => {
      const car = route.cars[i];
      ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
      ctx.fillStyle = car.bodyColor; ctx.shadowBlur = 10; ctx.shadowColor = route.track.accent;
      ctx.beginPath(); ctx.roundRect(-car.length / 2, -car.width / 2, car.length, car.width, car.cornerRadius); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = route.stripe; ctx.fillRect(-car.length / 2 + 2, 1, car.length - 4, 2);
      ctx.fillStyle = scenario === 'late_night_sleep' ? route.nightWindow : route.window;
      for (let j = 0; j < 3; j++) ctx.fillRect(-6 + 5 * j, -2, 3.5, 2.5);
      ctx.restore();
    });
  }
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
  particles: SandboxParticles;
}) {
  const { minute, scenario, weather, hasArt, terrain, bonds, positions, time, particles } = config;
  const daylight = Math.max(0, Math.sin((minute - 360) * Math.PI / 720));
  const dusk = Math.max(0, 1 - Math.abs(minute - 1050) / 150);
  if (!hasArt) {
    const sky = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
    for (const [offset, color] of ATMOSPHERE.sky[daylight > .25 ? 'day' : dusk > .4 ? 'twilight' : 'night']) sky.addColorStop(offset, color);
    ctx.fillStyle = sky; ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    for (let y = 10; y < WORLD_HEIGHT; y += 25) {
      for (let x = 7; x < WORLD_WIDTH; x += 33) {
        const offset = 5 * Math.sin(x * 3.1 + y * 1.4);
        ctx.fillStyle = 'rgba(135,156,184,' + (0.02 + (offset + 5) / 480) + ')';
        ctx.fillRect(x - offset, y + offset, 23 + offset, 16 - offset);
      }
    }
  }
  ctx.fillStyle = 'rgba(4,8,19,' + (0.22 - 0.17 * daylight) + ')'; ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  const center = MAP_COORDINATES.astrolabeCenter;
  for (const { radius, color, dash, width } of ATMOSPHERE.astrolabeRings) {
    arc(ctx, center.x, center.y, radius); ctx.setLineDash([...dash]); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
  }
  ctx.setLineDash([]);

  for (const { pts, name, fill, border, textColor } of DISTRICTS) {
    polyline(ctx, pts); ctx.closePath(); ctx.fillStyle = fill;
    ctx.globalAlpha = hasArt ? .55 : 1; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = border + '87'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = textColor; ctx.font = '600 13px "Noto Sans SC", sans-serif';
    ctx.fillText(name, pts[0][0] + 24, pts[0][1] + 28);
  }
  drawWater(ctx, time);
  if (terrain) drawTerrain(ctx);
  drawTransit(ctx, time, scenario);

  if (daylight < .3) {
    for (const [p1, ...rest] of CONSTELLATION_LINES) {
      polyline(ctx, [p1, ...rest]); ctx.strokeStyle = '#e4c6864d'; ctx.lineWidth = 1; ctx.stroke();
      for (const [x, y] of [p1, ...rest]) { arc(ctx, x, y, 2.5); ctx.fillStyle = '#f7d79c'; ctx.fill(); }
    }
    for (const { x, y } of STREET_LIGHTS) {
      const light = ctx.createRadialGradient(x, y, 1, x, y, 25);
      light.addColorStop(0, '#edd99eb5'); light.addColorStop(1, '#edd99e00');
      ctx.fillStyle = light; arc(ctx, x, y, 25); ctx.fill();
    }
  }
  if (bonds) for (const { from, to, color } of BONDS) {
    const a = positions.get(from); const b = positions.get(to);
    if (!a || !b) continue;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo((a.x + b.x) / 2, Math.min(a.y, b.y) - 46, b.x, b.y);
    ctx.strokeStyle = color + 'a0'; ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 7]); ctx.stroke(); ctx.setLineDash([]);
  }
  drawWeather(ctx, time, weather, particles);
}
