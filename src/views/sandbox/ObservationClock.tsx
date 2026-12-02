import { Clock3 } from 'lucide-react';
import { CLOCK_PREVIEWS, type ClockMode } from '../../data/sandboxData';
import { formatMinute, type ObservationClockProps } from './model';

export function ObservationClock({ observation, clockMode, onClockMode, onPreviewMinute }: ObservationClockProps) {
  const time = formatMinute(observation.minute) + ' JST';
  return <div className="sb-observation-clock" title={observation.clockLabel}>
    <label>
      <Clock3 size={15} aria-hidden="true"/><span>观测时段</span>
      <select aria-label="观测时段切换" value={observation.scrubbing ? 'manual' : clockMode}
        onChange={event => onClockMode(event.target.value as ClockMode)}>
        <option value="realtime">实时 JST</option>
        {Object.entries(CLOCK_PREVIEWS).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}
        {observation.scrubbing ? <option value="manual" disabled>自选时刻</option> : null}
      </select>
    </label>
    <label className="sb-clock-scrub">
      <input aria-label="24 小时 JST 观测时刻" aria-valuetext={time} type="range" min="0" max="1439"
        value={observation.minute} onChange={event => onPreviewMinute(Number(event.target.value))}/>
      <output>{time}</output>
    </label>
  </div>;
}
