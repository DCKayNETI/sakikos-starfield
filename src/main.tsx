import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BookOpen, Compass, Map, Moon, NotebookPen, Orbit, Search, ScrollText, Sun, Users, Feather, ListChecks } from 'lucide-react'
import { HashRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { latestChronicle, pageRoute } from './content'
import type { Character } from './data/characters'
import { SAKIKO_AUDIO, type RoutineEntry } from './data/sandboxData'
import { LiveUpdate } from './live-update'
import { jstClock, useClock } from './time'
import { asset, CharacterDrawer, Modal } from './ui'
import { Atlas, Chronicles, Diary, Editorial, Members, NotFound } from './views/Archives'
import './styles/tokens.css'
import './styles/rpg-ui.css'
import './styles/prose.css'

const Sandbox = lazy(() => import('./views/Sandbox'))
const Graph = lazy(() => import('./views/Graph'))
const SearchPanel = lazy(() => import('./search').then(module => ({ default: module.CommandPalette })))

const commands = [
  { path: '/', label: '沙盘', english: 'MAP', icon: Map },
  { path: '/atlas', label: '导览', english: 'ATLAS', icon: Compass },
  { path: '/world', label: '世界书', english: 'CODEX', icon: BookOpen },
  { path: '/chronicles', label: '编年史', english: 'CHRONICLE', icon: ScrollText },
  { path: '/diary', label: '共享日记', english: 'DIARY', icon: NotebookPen },
  { path: '/members', label: '成员档案', english: 'PARTY', icon: Users },
  { path: '/graph', label: '星轨图谱', english: 'BONDS', icon: Orbit },
]

function TokyoClock() {
  const now = useClock()
  return <span className="nav-clock mono" aria-label="日本标准时间">{jstClock.format(now)} <small>JST</small></span>
}

function ThemeButton({ light, onClick }: { light: boolean; onClick: () => void }) {
  return <button type="button" className="icon-button theme-button" aria-label={light ? '切换到星夜主题' : '切换到羊皮纸主题'}
    title={light ? '星夜主题' : '羊皮纸主题'} onClick={onClick}>{light ? <Moon size={17} /> : <Sun size={17} />}</button>
}

function Navigation({ onSearch, light, toggleTheme }: { onSearch: () => void; light: boolean; toggleTheme: () => void }) {
  const { pathname } = useLocation()
  return <header className="site-nav">
    <Link className="site-brand" to="/"><span>✦</span><span>sakiko’s starfield</span></Link>
    <nav aria-label="世界书导航" className="top-commands">
      {commands.map(({ path, label, icon: Icon }) => <NavLink key={path} to={path} end={path === '/'}
        className={pathname === '/导览' && path === '/atlas' ? 'active' : undefined} title={label}><Icon size={17} /><span>{label}</span></NavLink>)}
    </nav>
    <div className="site-tools">
      <button type="button" className="icon-button nav-search" onClick={onSearch} title="档案检索" aria-label="档案检索"><Search size={17} /><kbd>⌘ K</kbd></button>
      <ThemeButton light={light} onClick={toggleTheme} />
      <TokyoClock />
    </div>
  </header>
}

function CampMenu({ close, onSearch, light, toggleTheme }: {
  close: () => void; onSearch: () => void; light: boolean; toggleTheme: () => void
}) {
  return <Modal title="营地菜单" className="camp-menu" onClose={close}>
    <p className="eyebrow">STARFIELD ASTRAL ARCHIVES</p><h2>营地菜单</h2>
    <nav className="menu-commands" aria-label="营地导航">
      {[
        ...commands, { path: '/creator', label: '创作者随想', english: 'CREATOR', icon: Feather },
        { path: '/sandbox-log', label: '沙盘演进日志', english: 'CHANGELOG', icon: ListChecks },
      ].map(({ path, label, english, icon: Icon }) => <Link key={path} to={path} onClick={close}>
        <Icon size={19} /><span>{label}</span><small>{english}</small></Link>)}
    </nav>
    <div className="camp-utilities">
      <button type="button" className="rpg-button" onClick={onSearch}><Search size={16} />检索档案</button>
      <ThemeButton light={light} onClick={toggleTheme} />
    </div>
  </Modal>
}

function RouteScroll() {
  const { pathname, search } = useLocation()
  const previousPath = useRef('')
  useEffect(() => {
    const section = new URLSearchParams(search).get('section')
    const pathChanged = previousPath.current !== pathname
    previousPath.current = pathname
    if (!section) {
      if (pathChanged) window.scrollTo(0, 0)
      return
    }
    let observer: MutationObserver | undefined
    let frame = 0
    const reveal = () => {
      const element = document.getElementById(section)
      if (!element) return false
      const details = element.closest('details')
      if (details) details.open = true
      frame = requestAnimationFrame(() => element.scrollIntoView({ block: 'start' }))
      return true
    }
    if (!reveal()) {
      observer = new MutationObserver(() => { if (reveal()) observer?.disconnect() })
      const root = document.getElementById('root')
      if (root) observer.observe(root, { childList: true, subtree: true })
    }
    return () => { observer?.disconnect(); cancelAnimationFrame(frame) }
  }, [pathname, search])
  return null
}

interface SandboxEvents {
  onInspect: (character: Character, routine?: RoutineEntry) => void
  onMenu: () => void
  onSearch: () => void
  audioPlaying: boolean
  onAudio: () => void
}

function LiveSandbox(events: SandboxEvents) {
  const now = useClock()
  const latest = latestChronicle(now.getTime())
  return <Sandbox {...events} now={now} latest={latest} />
}

function App() {
  const location = useLocation()
  const home = location.pathname === '/' || location.pathname === '/map'
  const [light, setLight] = useState(() => document.documentElement.dataset.theme === 'light')
  const [palette, setPalette] = useState(false)
  const [menu, setMenu] = useState(false)
  const [inspected, setInspected] = useState<{ character: Character; routine?: RoutineEntry }>()
  const [audioPlaying, setAudioPlaying] = useState(false)
  const [audioError, setAudioError] = useState(false)
  const audio = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    const shortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setMenu(false)
        setPalette(value => !value)
      }
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [])

  useEffect(() => {
    const label = pageRoute(location.pathname)?.title ?? (location.pathname === '/graph' ? '星轨图谱' : '')
    document.title = label ? label + ' · sakiko’s starfield' : 'sakiko’s starfield · 乐团世界书'
  }, [location.pathname])

  function toggleTheme() {
    const next = !light
    setLight(next)
    document.documentElement.dataset.theme = next ? 'light' : 'dark'
    try { localStorage.setItem('starfield:theme', next ? 'light' : 'dark') } catch { /* Optional preference. */ }
  }

  function onSearch() {
    setMenu(false)
    setPalette(true)
  }

  function onAudio() {
    if (!audio.current) return
    setAudioError(false)
    if (audio.current.paused) void audio.current.play().catch(() => setAudioError(true))
    else audio.current.pause()
  }

  const sandbox = <LiveSandbox onInspect={(character, routine) => setInspected({ character, routine })}
    onMenu={() => setMenu(true)} onSearch={onSearch} audioPlaying={audioPlaying} onAudio={onAudio} />
  return <div className={`application ${home ? 'application-home' : ''}`}>
    {!home && <><a href="#main" className="skip-link" onClick={event => {
      event.preventDefault()
      const main = document.getElementById('main')
      main?.setAttribute('tabindex', '-1')
      main?.focus()
    }}>跳到正文</a><Navigation onSearch={onSearch} light={light} toggleTheme={toggleTheme} /></>}
    <RouteScroll />
    <Suspense fallback={<div className="loading-scene" role="status">✦ 正在校准星轨…</div>}>
      <Routes>
        <Route path="/" element={sandbox} />
        <Route path="/map" element={sandbox} />
        <Route path="/atlas" element={<Atlas />} />
        <Route path="/导览" element={<Atlas />} />
        <Route path="/world" element={<Editorial kind="world" />} />
        <Route path="/chronicles/:slug?" element={<Chronicles />} />
        <Route path="/diary" element={<Diary key={location.search} />} />
        <Route path="/members/:slug?" element={<Members />} />
        <Route path="/creator" element={<Editorial kind="creator" />} />
        <Route path="/sandbox-log" element={<Editorial kind="sandbox-log" />} />
        <Route path="/graph" element={<Graph />} />
        <Route path="/doc/*" element={<Editorial kind="document" />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
    {audioError && <div role="status" className="audio-notice rpg-frame"><span>未能播放据点音轨。</span><button type="button" onClick={() => setAudioError(false)}>关闭</button></div>}
    <audio ref={audio} src={asset(SAKIKO_AUDIO.path)} preload="none" loop onPlay={() => setAudioPlaying(true)} onPause={() => setAudioPlaying(false)} />
    {menu && <CampMenu close={() => setMenu(false)} onSearch={onSearch} light={light} toggleTheme={toggleTheme} />}
    {inspected && <CharacterDrawer key={inspected.character.id} {...inspected} onClose={() => setInspected(undefined)}
      onInspect={character => setInspected({ character })} />}
    {palette && <Suspense fallback={null}><SearchPanel onClose={() => setPalette(false)} /></Suspense>}
    <LiveUpdate />
  </div>
}

const root = document.getElementById('root')
if (!root) throw new Error('The Starfield app requires a root element')
createRoot(root).render(<HashRouter><App /></HashRouter>)
