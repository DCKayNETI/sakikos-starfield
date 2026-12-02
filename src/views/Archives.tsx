import { Suspense, useEffect, useState } from 'react'
import { Archive, ArrowDownUp, ArrowLeft, ArrowRight, BookOpen, CalendarDays, Map, NotebookPen, PenLine, Radio, ScrollText, Users } from 'lucide-react'
import { Link, NavLink, useLocation, useParams } from 'react-router-dom'
import { latestChronicle, pageByRoute, pageRoute, resolution, sectionRoute, useArchive, volumes, type ArchiveEntry, type Page, type PageMetadata } from '../content'
import { CHARACTERS, CHARACTER_ROSTER, type Character, type CharacterId, type Costume } from '../data/characters'
import { getCharacterBonds } from '../data/sandboxData'
import { Backlinks, Contents, Prose } from '../prose'
import { jstClock, jstDate, useClock } from '../time'
import { Artwork, asset, BandEmblem, characterStyle, Chibi, Standee } from '../ui'

const banners = {
  world: 'assets/generated/banners/banner-world.png',
  chronicles: 'assets/generated/banners/banner-chronicles.png',
  diary: 'assets/generated/banners/banner-diary.png',
  creator: 'assets/generated/banners/banner-creator.png',
}

const partyBands = ['MyGO!!!!!', 'Ave Mujica', 'sumimi'] as const

function PageBanner({ image, label, title, className = '' }: { image: string; label: string; title: string; className?: string }) {
  return <Artwork path={image} className={`chapter-banner ${className}`}>
    <div className="chapter-title">
      <p className="eyebrow"><span aria-hidden="true">✧</span>{label}</p>
      <h1>{title}</h1>
    </div>
  </Artwork>
}

function Reader({ page, html = page.html, sidebar = true }: { page: Page; html?: string; sidebar?: boolean }) {
  return <div className={`reader-layout ${sidebar && page.toc.length ? '' : 'reader-centered'}`}>
    <div className="reader-body">
      <Prose html={html} />
      <Backlinks page={page} />
    </div>
    {sidebar && <Contents route={page.route} headings={page.toc} />}
  </div>
}

function MissingDocument() {
  return <main id="main" className="missing-document">
    <p className="eyebrow">ARCHIVE</p>
    <h1>未找到这份档案</h1>
    <Link className="rpg-button" to="/atlas"><ArrowLeft size={16} /> 返回导览</Link>
  </main>
}

function AtlasRole({ character, linked = false }: { character: Character; linked?: boolean }) {
  const parts = character.atlasRole.split(/(\[\[[^\]]+\]\])/g)
  return parts.map((part, index) => {
    if (!part.startsWith('[[')) return part
    const target = part.slice(2, -2)
    const route = resolution[target] ?? resolution[target.toLowerCase()]
    return linked && route ? <Link className="quiet-link" key={index} to={route}>{target}</Link> : target
  })
}

function Roster({ atlas = false }: { atlas?: boolean }) {
  return <div className="party-roster">
    {partyBands.map(band => <section key={band} id={band.toLowerCase().replace(/\W/g, '-')} className="roster-band">
      <h2><BandEmblem band={band} /></h2>
      <div className="roster-grid">
        {CHARACTER_ROSTER.filter(character => atlas ? character.band === band : character.bands.includes(band)).map(character =>
          <Link className="rpg-frame roster-card" key={character.id} to={`/members/${character.id}`} style={characterStyle(character)}>
            <div className="roster-art">
              <img className="roster-standee" src={asset(character.assets.uniform.path)} alt="" loading="lazy" />
              <Chibi character={character} className="roster-chibi" />
              <ArrowRight className="roster-arrow" size={15} />
            </div>
            <div className="roster-copy">
              <strong>{character.nameZh}</strong>
              <span>{character.stageName ?? character.nameEn}</span>
              <p><AtlasRole character={character} /></p>
            </div>
          </Link>,
        )}
      </div>
    </section>)}
  </div>
}

function ObservatoryPulse() {
  const now = useClock()
  const latest = latestChronicle(now.getTime())
  return <div className="observatory-pulse">
    <div><span className="mono">{jstClock.format(now)} JST</span><span>{jstDate.format(now)}</span></div>
    {latest && <Link to={latest.route}><Radio size={15} /><span>{latest.title}</span><ArrowRight size={15} /></Link>}
  </div>
}

const pillars = [
  { route: '/world', title: '世界典籍', label: 'WORLD INFO', icon: BookOpen, count: () => pageByRoute.get('/world')?.toc.length, unit: '篇章' },
  { route: '/chronicles', title: '主线编年', label: 'CHRONICLES', icon: ScrollText, count: () => volumes.length, unit: '卷归档' },
  { route: '/diary', title: '共享日记', label: 'DIARY', icon: NotebookPen, count: () => pageByRoute.get('/diary')?.entryCount, unit: '篇手记' },
  { route: '/members', title: '成员档案', label: 'PARTY', icon: Users, count: () => CHARACTER_ROSTER.length, unit: '位成员' },
  { route: '/creator', title: '创作者随想', label: 'CREATOR NOTES', icon: PenLine, count: () => pageByRoute.get('/creator')?.toc.length, unit: '篇章' },
  { route: '/?view=map', title: '全景沙盘', label: 'TOKYO OVERWORLD', icon: Map, count: () => 5, unit: '处据点' },
]

function AtlasSource({ metadata }: { metadata: PageMetadata }) {
  const page = useArchive(metadata)
  return page && <Reader page={page} />
}

export function Atlas() {
  const metadata = pageByRoute.get('/atlas')
  const { search } = useLocation()
  const section = new URLSearchParams(search).get('section')
  const [opened, setOpened] = useState(false)
  useEffect(() => { if (section) setOpened(true) }, [section])
  return <main id="main" className="archive-page">
    <Artwork path="assets/generated/hero-starfield.png" className="atlas-hero">
      <div className="atlas-orrery" aria-hidden="true"><div /><div /><span>✦</span></div>
      <div className="atlas-title">
        <p className="eyebrow">TOKYO CELESTIAL OBSERVATORY</p>
        <h1>sakiko’s <em>starfield</em></h1>
        <p className="atlas-subtitle">乐团世界书</p>
        <blockquote>「就算迷茫，也要向着光芒奏响命运的弦音。」</blockquote>
        <div className="button-row">
          <Link className="rpg-button primary" to="/?view=map"><Map size={17} />进入全景沙盘</Link>
          <Link className="rpg-button" to="/world"><BookOpen size={17} />开启世界书</Link>
        </div>
      </div>
      <ObservatoryPulse />
    </Artwork>
    <section className="atlas-section">
      <div className="section-heading"><div><p className="eyebrow">ARCHIVE INDEX</p><h2>核心载体</h2></div><span aria-hidden>✧</span></div>
      <div className="pillar-grid">
        {pillars.map(({ route, title, label, icon: Icon, count, unit }) =>
          <Link key={route} to={route} className="rpg-frame pillar">
            <Icon className="pillar-icon" size={25} strokeWidth={1.4} />
            <div><span className="eyebrow">{label}</span><h3>{title}</h3></div>
            <span className="pillar-count">{count()} {unit} <ArrowRight size={14} /></span>
          </Link>,
        )}
      </div>
    </section>
    <section className="atlas-section">
      <div className="section-heading"><div><p className="eyebrow">CAST OF ELEVEN</p><h2>全员长期记忆档案</h2></div><span aria-hidden>✧</span></div>
      <Roster atlas />
    </section>
    {metadata && <details className="archive-details rpg-frame atlas-section" open={opened}
      onToggle={event => setOpened(event.currentTarget.open)}>
      <summary>维基导览原文</summary>
      {opened && <Suspense fallback={<p role="status">正在读取导览…</p>}><AtlasSource metadata={metadata} /></Suspense>}
    </details>}
  </main>
}

export function Editorial({ kind }: { kind: 'world' | 'creator' | 'sandbox-log' | 'document' }) {
  const { pathname } = useLocation()
  const page = useArchive(pageRoute(pathname))
  if (!page) return <MissingDocument />
  const names = { world: '世界典籍', creator: '创作者随想', 'sandbox-log': '沙盘演进日志', document: page.title }
  const labels = { world: 'WORLD INFO CODEX', creator: 'CREATOR NOTES', 'sandbox-log': 'SANDBOX CHANGELOG', document: 'WORLD BOOK ARCHIVE' }
  return <main id="main" className="archive-page">
    <PageBanner image={kind === 'world' ? banners.world : banners.creator} title={names[kind]} label={labels[kind]} className={kind} />
    <Reader page={page} />
  </main>
}

function VolumeTabs() {
  return <nav className="volume-tabs" aria-label="编年史卷宗">
    <NavLink to="/chronicles" end>卷宗索引</NavLink>
    {volumes.map(volume => {
      const period = volume.route.match(/(\d{4})-(\d{2})$/)
      const label = period ? `${period[1]} 年 ${Number(period[2])} 月卷` : volume.title
      return <NavLink key={volume.slug} to={volume.route}>{label}</NavLink>
    })}
  </nav>
}

export function Chronicles() {
  const { pathname } = useLocation()
  const page = useArchive(pageRoute(pathname))
  if (!page) return <MissingDocument />
  const headings = page.entries.map(entry => ({ id: entry.id, text: entry.timestamp + ' · ' + entry.title, depth: 3 }))
  return <main id="main" className="archive-page">
    <PageBanner image={banners.chronicles} label="MAIN SCENARIO LOG" title="主世界编年史" className="chronicles" />
    <VolumeTabs />
    {page.entries.length ? <div className="reader-layout chronicle-layout">
      <div className="reader-body">
        {page.introHtml && <Prose html={page.introHtml} />}
        <div className="chronicle-rail">
          {page.entries.map(entry => <article className="rpg-frame chronicle-slice" key={entry.id}>
            <time dateTime={entry.date ?? undefined} className="entry-date"><CalendarDays size={14} />{entry.timestamp.replace(/ JST$/, '')} JST</time>
            <Prose html={entry.html} />
          </article>)}
        </div>
        <Backlinks page={page} />
      </div>
      <Contents route={page.route} headings={headings} />
    </div> : <Reader page={page} />}
  </main>
}

function DiaryEntry({ entry }: { entry: ArchiveEntry }) {
  const author = entry.author ? CHARACTERS[entry.author] : undefined
  return <article className="diary-entry rpg-frame" style={author && characterStyle(author)}>
    <div className="diary-entry-seal">
      {author && <Link className="diary-author-stamp" aria-label={author.nameZh + '的档案'} to={`/members/${author.id}`}><Chibi character={author} /></Link>}
      <time dateTime={entry.date ?? undefined} className="entry-date">{entry.timestamp.replace(/ JST$/, '')} JST</time>
    </div>
    <Prose html={entry.html} />
  </article>
}

export function Diary() {
  const page = useArchive(pageByRoute.get('/diary'))
  const [author, setAuthor] = useState<CharacterId | null>(null)
  const [newest, setNewest] = useState(true)
  if (!page) return <MissingDocument />
  const entries = page.entries.filter(entry => !author || entry.author === author)
    .sort((a, b) => (newest ? -1 : 1) * (a.date ?? '').localeCompare(b.date ?? ''))
  return <main id="main" className="archive-page diary-page">
    <PageBanner image={banners.diary} label="CAMP JOURNAL" title="乐团共享日记" className="diary" />
    <section className="notebook diary-sheet">
      <details className="archive-details rpg-frame notebook-protocol">
        <summary>协议与使用规范</summary><Prose html={page.introHtml} />
      </details>
      <div className="diary-controls">
        <div className="diary-filters" aria-label="按作者筛选">
          <button type="button" className="all-authors" aria-pressed={!author} onClick={() => setAuthor(null)}><Archive size={21} /> 全员</button>
          {CHARACTER_ROSTER.map(character => <button type="button" key={character.id} aria-pressed={author === character.id}
            onClick={() => setAuthor(author === character.id ? null : character.id)} style={characterStyle(character)}>
            <Chibi character={character} /><span>{character.nameZh}</span>
          </button>)}
        </div>
        <div className="diary-toolbar">
          <span>{entries.length} 篇手记</span>
          <button type="button" className="rpg-button" onClick={() => setNewest(!newest)}><ArrowDownUp size={15} />{newest ? '最新在前' : '按时间顺序'}</button>
        </div>
      </div>
      <div className="diary-entries">{entries.length ? entries.map(entry => <DiaryEntry key={entry.id} entry={entry} />) : <p>这位成员暂无手记。</p>}</div>
      <Backlinks page={page} />
    </section>
  </main>
}

export function Members() {
  const { slug } = useParams()
  if (!slug) return <main id="main" className="archive-page">
    <PageBanner image="assets/generated/hero-starfield.png" label="PARTY DIRECTORY" title="成员长期记忆档案" />
    <div className="atlas-section"><Roster /></div>
  </main>
  const character = CHARACTER_ROSTER.find(member => member.id === slug || member.wikiSlug.split('/').at(-1) === slug)
  const metadata = character && pageByRoute.get(`/members/${character.id}`)
  return character && metadata ? <Dossier key={character.id} character={character} metadata={metadata} /> : <MissingDocument />
}

function Dossier({ character, metadata }: { character: Character; metadata: PageMetadata }) {
  const [costume, setCostume] = useState<Costume>('uniform')
  const page = useArchive(metadata)!
  const aliases = [...new Set([...character.aliases, ...page.aliases, ...page.tags])].filter(alias => alias !== character.nameZh)
  return <main id="main" className="archive-page">
    <div className="dossier-hero" style={characterStyle(character)}>
      <div className="character-stage">
        <div className="character-info">
          <Link className="quiet-link" to="/members"><ArrowLeft size={15} />全员名录</Link>
          <div className="dossier-band">{character.bands.map(band => <BandEmblem key={band} band={band} />)}</div>
          <h1>{character.nameZh}</h1>
          <p className="character-name-en">{character.nameEn}{character.stageName && ' · ' + character.stageName}</p>
          <p><AtlasRole character={character} linked /></p>
          <div className="dossier-tags">{aliases.map(tag => <span key={tag}>{tag}</span>)}</div>
          <div className="dossier-jumps">
            {page.toc.filter(heading => heading.depth === 2 && /^[1-5]\.\s/.test(heading.text))
              .map(heading => <Link key={heading.id} to={sectionRoute(page.route, heading.id)}>{heading.text}</Link>)}
          </div>
        </div>
        <Standee character={character} costume={costume} setCostume={setCostume} className="dossier-stage" />
        <Chibi character={character} className="dossier-chibi" />
      </div>
    </div>
    <Reader page={page} />
    <section className="atlas-section dossier-bonds">
      <h2>关联成员</h2>
      <div className="button-row">{getCharacterBonds(character.id).map(bond => {
        const partner = CHARACTERS[bond.from === character.id ? bond.to : bond.from]
        return <Link key={partner.id} className="rpg-button" to={`/members/${partner.id}`}>{partner.nameZh} · {bond.label}</Link>
      })}</div>
    </section>
  </main>
}

export function NotFound() {
  return <MissingDocument />
}
