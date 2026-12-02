import type { Character, CharacterId } from '../../data/characters';
import { KEY_LANDMARKS, type ClockMode, type DioramaRoomId, type Landmark, type RoutineEntry, type ScenarioKey } from '../../data/sandboxData';

export const ROOMS = {
  ring: { landmark: 'lm_ring', label: 'Livehouse RiNG', short: 'RiNG', name: '地下排练室', color: '#80a8c9',
    lore: '西池袋地下的排练室。围着一张矮桌，乐谱、琴弦和刚端来的咖啡总能找到地方。',
    hotspots: [[9, 44], [53, 60], [18, 36], [77, 47], [50, 29]] },
  haneoka: { landmark: 'lm_haneoka', label: '羽丘女子学园', short: '羽丘', name: '走廊中庭与音乐室', color: '#b99977',
    lore: '长廊的窗格留着下午的天光。课后的石阶、琴凳和谱架见证了一次又一次的相遇。',
    hotspots: [[15, 59], [65, 64], [16, 50], [89, 43], [59, 29]] },
  tsukinomori: { landmark: 'lm_tsukinomori', label: '月之森女子学园', short: '月之森', name: '玻璃温室琴房', color: '#81b1a1',
    lore: '温室的玻璃穹顶下，园艺花盆环抱着琴房。午后的红茶和翻过的谱纸安静地留在桌上。',
    hotspots: [[13, 53], [51, 56], [13, 43], [74, 49], [52, 23]] },
  stellar: { landmark: 'lm_stellar_hall', label: 'Stellar Hall', short: 'Stellar', name: '暗场剧场后台', color: '#b48298',
    lore: '丝绒帷幕后的舞台后台。镜灯与星盘隔着磨砂玻璃相望，键盘静待下一次开场。',
    hotspots: [[7, 45], [52, 60], [19, 50], [85, 39], [50, 25]] },
  mejiro: { landmark: 'lm_mejiro', label: '目白公寓', short: '目白', name: '深夜乐谱书房', color: '#bd9a77',
    lore: '小桌上的谱纸被台灯照暖，窗外是夜色里的东京。钢琴和一盏茶作伴。',
    hotspots: [[15, 50], [52, 54], [83, 43], [83, 29], [20, 26]] },
} as const satisfies Record<DioramaRoomId, {
  landmark: string; label: string; short: string; name: string; color: string; lore: string;
  hotspots: readonly (readonly [number, number])[];
}>;

export type RoomId = DioramaRoomId;
export const ROOM_IDS = Object.keys(ROOMS) as RoomId[];

export function isRoomId(value: string | null): value is RoomId {
  return value !== null && Object.hasOwn(ROOMS, value);
}

export function roomForLandmark(landmark: string): RoomId | undefined {
  return ROOM_IDS.find(id => ROOMS[id].landmark === landmark);
}

export const MAP_LANDMARKS: readonly Landmark[] = [
  ...KEY_LANDMARKS,
  { id: 'lm_mejiro', x: 820, y: 440, name: '目白公寓', color: '#dfb97c', icon: '⌂', desc: ROOMS.mejiro.lore },
  { id: 'lm_ikebukuro', x: 425, y: 270, name: '池袋站', color: '#b5b7dd', icon: '◈', desc: '从西口赴 RiNG，或在此换乘山手线。' },
  { id: 'lm_shinjuku', x: 1190, y: 110, name: '新宿', color: '#b5b7dd', icon: '◈', desc: '都心商圈与偶像通告聚集地。' },
  { id: 'lm_shibuya', x: 380, y: 565, name: '涩谷', color: '#b5b7dd', icon: '◈', desc: '商业舞台与地下乐器排练空间。' },
  { id: 'lm_meguro', x: 885, y: 675, name: '目黑', color: '#b5b7dd', icon: '◈', desc: '琴童家教与配器工坊所在的街区。' },
  { id: 'lm_asukayama', x: 910, y: 178, name: '飞鸟山公园', color: '#96b99c', icon: '◈', desc: '跨线天桥上可以眺望都电沿线的车流。' },
];

const tokyoMinuteClock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const tokyoSecondClock = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
const tokyoCalendar = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Tokyo', month: 'long', day: 'numeric', weekday: 'short' });

export function tokyoMinute(date: Date) {
  const [hour, minute] = tokyoMinuteClock.format(date).split(':').map(Number);
  return hour * 60 + minute;
}

export const jstClock = (date: Date) => tokyoSecondClock.format(date);
export const jstCalendar = (date: Date) => tokyoCalendar.format(date);
export const formatMinute = (minute: number) => [Math.floor(minute / 60), minute % 60].map(value => String(value).padStart(2, '0')).join(':');
export const dayPhase = (minute: number) => minute < 300 ? 'MIDNIGHT' : minute < 450 ? 'DAWN' : minute < 990 ? 'DAY' : minute < 1140 ? 'DUSK' : 'NIGHT';

export interface SandboxProps {
  onInspect: (character: Character, routine?: RoutineEntry) => void;
  onMenu: () => void;
  onSearch: () => void;
  audioPlaying: boolean;
  onAudio: () => void;
  now: Date;
  latest?: { title: string; route: string };
}

export interface Observation {
  minute: number;
  realMinute: number;
  scenario: ScenarioKey;
  preview: boolean;
  scrubbing: boolean;
  clockLabel: string;
  routines: Readonly<Record<CharacterId, RoutineEntry>>;
}

export interface ObservationClockProps {
  observation: Observation;
  clockMode: ClockMode;
  onClockMode: (mode: ClockMode) => void;
  onPreviewMinute: (minute: number) => void;
}
