import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Headphones, MoonStar, Orbit, Sun, X } from 'lucide-react'
import type { Character, Costume } from './data/characters'
import { CHARACTERS } from './data/characters'
import { getCharacterBonds, getRoutineAnchors, getSandboxClock, type RoutineEntry } from './data/sandboxData'
import { useClock } from './time'

export function asset(path: string) {
  return import.meta.env.BASE_URL + path.replace(/^\/+/, '')
}

export function characterStyle(character: Character) {
  return { '--accent': character.colors.accent, '--accent-secondary': character.colors.secondary } as CSSProperties
}

export function Artwork({ path, className, children, style }: {
  path?: string; className?: string; children?: ReactNode; style?: CSSProperties
}) {
  return <div className={`artwork ${className ?? ''}`} style={style}>
    {path && <div className="artwork-image" style={{ backgroundImage: `url("${asset(path)}")` }} aria-hidden="true" />}
    {children}
  </div>
}

export function Portrait({ character, className }: { character: Character; className?: string }) {
  return <span className={`portrait ${className ?? ''}`} style={characterStyle(character)}>
    <img src={asset(character.assets.avatar.path)} alt="" loading="lazy" />
  </span>
}

export function Chibi({ character, className, frame }: { character: Character; className?: string; frame?: string }) {
  const primary = `assets/chibi/${character.id}.png`
  const [failed, setFailed] = useState<Set<string>>(() => new Set())
  const active = [frame, primary, character.assets.avatar.path].find((path): path is string => !!path && !failed.has(path))
  const classes = `chibi ${className ?? ''}`
  if (!active) return <span className={classes + ' chibi-fallback'} style={characterStyle(character)}>{character.nameZh.slice(-2)}</span>
  const avatar = active === character.assets.avatar.path
  const framing = avatar ? 'avatar' : active === frame ? frame.split('/').at(-1)?.split('-')[0] : character.id === 'sakiko' ? 'sakiko' : undefined
  return <span className={classes} data-framing={framing}>
    <img className="chibi-image" src={asset(active)} alt="" draggable={false}
      onError={() => setFailed(previous => new Set(previous).add(active))} />
  </span>
}

export function Modal({ title, className = '', onClose, children }: {
  title: string; className?: string; onClose: () => void; children: ReactNode
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const node = dialog.current
    node?.showModal()
    return () => node?.close()
  }, [])
  return <dialog ref={dialog} className={`rpg-frame modal ${className}`} aria-label={title}
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="modal-inner">
      <button type="button" className="icon-button modal-close" aria-label="关闭" onClick={onClose}><X size={19} /></button>
      {children}
    </div>
  </dialog>
}

export function BandEmblem({ band }: { band: Character['band'] }) {
  const Icon = { 'MyGO!!!!!': Headphones, 'Ave Mujica': MoonStar, sumimi: Sun }[band]
  return <span className="band-emblem" data-band={band}><Icon size={15} aria-hidden />{band}</span>
}

export function Standee({ character, costume, setCostume, className = '' }: {
  character: Character; costume: Costume; setCostume: (costume: Costume) => void; className?: string
}) {
  const display = costume === 'stage' ? (character.assets.stage ?? character.assets.uniform) : character.assets.uniform
  return <div className={`standee-stage ${className}`}>
    <div className="standee-orbit" aria-hidden />
    <img className="standee" src={asset(display.path)} alt={`${character.nameZh} · ${display === character.assets.stage ? '演出服' : '制服'}`} />
    {character.assets.stage && <div className="segmented costume-switch" aria-label="立绘服装">
      <button type="button" aria-pressed={costume === 'uniform'} onClick={() => setCostume('uniform')}>制服</button>
      <button type="button" aria-pressed={costume === 'stage'} onClick={() => setCostume('stage')}>演出服</button>
    </div>}
  </div>
}

export function CharacterDrawer({ character, routine, onClose, onInspect }: {
  character: Character; routine?: RoutineEntry; onClose: () => void; onInspect: (character: Character) => void
}) {
  const now = useClock()
  const [costume, setCostume] = useState<Costume>(character.sandbox.currentForm)
  const schedule = routine ?? getRoutineAnchors(getSandboxClock(now).scenario)[character.id]
  return <Modal title={character.nameZh + '状态'} className="status-drawer" onClose={onClose}>
    <div className="character-stage" style={characterStyle(character)}>
      <div className="character-info">
        <p className="eyebrow"><Orbit size={16} /> CHARACTER STATUS</p>
        <BandEmblem band={character.band} />
        <h2>{character.nameZh}</h2>
        <p className="character-name-en">{character.stageName ?? character.nameEn}</p>
        <p>{character.role}</p>
        <blockquote>{schedule.quote || character.sandbox.quote}</blockquote>
        <dl className="status-list">
          <div><dt>当前位置</dt><dd>{schedule.loc}</dd></div>
          <div><dt>当前行动</dt><dd>{schedule.act}</dd></div>
        </dl>
        <div className="bond-pills" aria-label="角色羁绊">
          {getCharacterBonds(character.id).map(bond => {
            const partner = CHARACTERS[bond.from === character.id ? bond.to : bond.from]
            return <button type="button" key={partner.id} onClick={() => onInspect(partner)} title={bond.label}>
              <Portrait character={partner} />{partner.nameZh}
            </button>
          })}
        </div>
        <Link className="rpg-button primary" to={`/members/${character.id}`} onClick={onClose}><BookOpen size={16} />打开长期记忆档案</Link>
      </div>
      <Standee character={character} costume={costume} setCostume={setCostume} />
    </div>
  </Modal>
}
