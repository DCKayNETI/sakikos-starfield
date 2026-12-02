import { useSyncExternalStore } from 'react';
import { SAKIKO_CHIBI } from '../../data/assetsManifest';
import type { CharacterId } from '../../data/characters';
import type { DioramaRoomId } from '../../data/sandboxData';

export const CHIBI_REACTION_MS = 3500;
export const CHIBI_POSES = { stand: '站姿', walk: '漫步', action: '专属动作', sleep: '小憩' } as const;
export type ChibiAction = keyof typeof CHIBI_POSES;
export type ChibiPose = ChibiAction | 'piano' | 'audio' | 'bow';
const PIANO_CONTEXTS = new Set(['mejiro', 'tsukinomori', 'stellar', 'haneoka', 'preview']);

export function routineIsAsleep(action: string, minute: number) {
  return minute < 360 || /安睡|入睡|沉睡|酣睡|休眠|小憩|补觉|打盹|打着.*呼噜|闭目休息|靠.*休息/.test(action);
}

export function resolveChibiPose(id: CharacterId, { asleep, walking, action, audio, tapped, context }: {
  asleep?: boolean; walking?: boolean; action?: boolean; audio?: boolean; tapped?: boolean;
  context?: DioramaRoomId | 'overworld' | 'preview';
}): ChibiPose {
  if (tapped) return id === 'sakiko' ? 'bow' : 'action';
  if (asleep) return 'sleep';
  if (walking) return 'walk';
  if (id !== 'sakiko') return action ? 'action' : 'stand';
  const pianoAllowed = context !== undefined && PIANO_CONTEXTS.has(context);
  // The supplied audio sequence includes her walking up to a piano.
  if (audio) return pianoAllowed ? 'audio' : 'bow';
  return action ? (pianoAllowed ? 'piano' : 'bow') : 'stand';
}

export function frameForMotion(id: CharacterId, pose: ChibiPose, elapsedMs: number) {
  if (id !== 'sakiko') {
    const alternate = pose === 'walk' && Math.floor(elapsedMs / 280) % 2 === 1;
    const suffix = pose === 'stand' || alternate ? '' : '-' + pose;
    return `assets/chibi/${id}${suffix}.png`;
  }
  const motion = pose === 'action' ? 'bow' : pose;
  const sequence = SAKIKO_CHIBI.sequences[motion === 'stand' ? 'idle' : motion === 'piano' ? 'pianoLoop' : motion];
  const index = Math.floor(Math.max(0, elapsedMs) / (motion === 'sleep' ? 200 : 105));
  return sequence[motion === 'bow' ? Math.min(index, sequence.length - 1) : index % sequence.length]!.path;
}

export function chibiMotionFrames(id: CharacterId): string[] {
  if (id === 'sakiko') return Object.values(SAKIKO_CHIBI.sequences).flatMap(sequence => sequence.map(frame => frame.path));
  return (Object.keys(CHIBI_POSES) as ChibiAction[]).map(pose => frameForMotion(id, pose, 0));
}

const subscribers = new Set<() => void>();
let timer: number | undefined;
let tick = 0;
function subscribe(listener: () => void) {
  subscribers.add(listener);
  timer ??= window.setInterval(() => {
    tick = performance.now();
    subscribers.forEach(update => update());
  }, 35);
  return () => {
    subscribers.delete(listener);
    if (!subscribers.size) {
      window.clearInterval(timer);
      timer = undefined;
    }
  };
}
const motionTick = () => tick;
export function useChibiClock() {
  return useSyncExternalStore(subscribe, motionTick);
}
