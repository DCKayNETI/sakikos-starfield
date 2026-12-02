import { useEffect, useLayoutEffect, useMemo, useRef, useState, type FocusEvent, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import { Compass } from 'lucide-react'
import { Link } from 'react-router-dom'
import { pageBySlug, sectionRoute, type Heading, type PageMetadata } from './content'
import { jstUnlock } from './time'

export const gateLabel = '🔒 星轨观测锁定'

function countdown(milliseconds: number) {
  const total = Math.ceil(Math.max(milliseconds, 0) / 1000)
  const days = Math.floor(total / 86400)
  const clock = [Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60]
    .map(value => String(value).padStart(2, '0')).join(':')
  return (days ? `${days} 日 ` : '') + clock
}

function useTimeGates(ref: { current: HTMLDivElement | null }, html: string) {
  useLayoutEffect(() => {
    const host = ref.current
    if (!host) return
    const gates = [...host.querySelectorAll<HTMLElement>('.time-gate[data-unlock]')].map(node => {
      const unlock = Date.parse(node.dataset.unlock ?? '')
      const body = document.createElement('div')
      body.className = 'gate-body'
      const veil = document.createElement('div')
      veil.className = 'gate-veil'
      const title = document.createElement('strong')
      title.className = 'gate-title'
      title.textContent = gateLabel
      const copy = document.createElement('time')
      const counter = document.createElement('span')
      counter.className = 'gate-clock'
      if (Number.isFinite(unlock)) {
        copy.dateTime = new Date(unlock).toISOString()
        copy.textContent = jstUnlock.format(unlock) + ' JST'
      } else copy.textContent = '解锁时间待定'
      body.append(...node.childNodes)
      veil.append(title, copy, counter)
      node.append(body, veil)
      node.dataset.ready = 'true'
      return { node, body, veil, counter, unlock, opened: false }
    })
    if (!gates.length) return

    let timer: number | undefined
    function tick() {
      window.clearTimeout(timer)
      const now = Date.now()
      let pending = Infinity
      for (const gate of gates) {
        const remaining = gate.unlock - now
        if (remaining <= 0) {
          if (!gate.opened) {
            gate.opened = true
            gate.node.dataset.open = 'true'
            gate.body.hidden = false
            gate.veil.hidden = true
          }
        } else {
          gate.opened = false
          gate.node.dataset.open = 'false'
          gate.body.hidden = true
          gate.veil.hidden = false
          gate.counter.textContent = Number.isFinite(remaining) ? countdown(remaining) : '—'
          if (Number.isFinite(remaining)) pending = Math.min(pending, remaining)
        }
      }
      if (Number.isFinite(pending)) timer = window.setTimeout(tick, Math.min(1000, pending))
    }

    tick()
    window.addEventListener('focus', tick)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', tick)
      document.removeEventListener('visibilitychange', tick)
      gates.forEach(({ node, body, veil }) => {
        body.replaceWith(...body.childNodes)
        veil.remove()
        delete node.dataset.ready
        delete node.dataset.open
      })
    }
  }, [ref, html])
}

type Preview = { page: PageMetadata; left: number; top: number; above: boolean }

export function Prose({ html, className = '' }: { html: string; className?: string }) {
  const root = useRef<HTMLDivElement>(null)
  const [preview, setPreview] = useState<Preview | null>(null)
  useTimeGates(root, html)
  const markup = useMemo(() => ({ __html: html }), [html])

  useEffect(() => {
    if (!preview) return
    const dismiss = () => setPreview(null)
    const keyboard = (event: KeyboardEvent) => { if (event.key === 'Escape') dismiss() }
    window.addEventListener('scroll', dismiss, true)
    window.addEventListener('resize', dismiss)
    window.addEventListener('keydown', keyboard)
    return () => {
      window.removeEventListener('scroll', dismiss, true)
      window.removeEventListener('resize', dismiss)
      window.removeEventListener('keydown', keyboard)
    }
  }, [preview])

  function show(event: FocusEvent | MouseEvent) {
    const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>('a[data-wiki]')
    const target = anchor?.dataset.wiki
    const page = target ? pageBySlug.get(target) : undefined
    if (!anchor || !page) return
    const rect = anchor.getBoundingClientRect()
    const above = window.innerHeight - rect.bottom < 168 && rect.top > 168
    setPreview({
      page, left: Math.max(12, Math.min(rect.left, window.innerWidth - 330)),
      top: above ? rect.top - 10 : rect.bottom + 10, above,
    })
  }

  return <>
    <div ref={root} className={`prose ${className}`} onMouseOver={show} onFocus={show}
      onMouseOut={() => setPreview(null)} onBlur={() => setPreview(null)}
      dangerouslySetInnerHTML={markup} />
    {preview && createPortal(
      <aside className="rpg-frame wiki-preview" role="tooltip" data-above={preview.above} style={{ top: preview.top, left: preview.left }}>
        <span className="eyebrow"><Compass size={12} /> 档案预览</span>
        <strong>{preview.page.title}</strong>
        {preview.page.preview && <span className="preview-copy">{preview.page.preview}</span>}
        {!!preview.page.tags.length && <span>{preview.page.tags.slice(0, 3).join(' · ')}</span>}
      </aside>, document.body,
    )}
  </>
}

export function Contents({ route, headings }: { route: string; headings: Heading[] }) {
  if (!headings.length) return null
  return <nav className="contents rpg-frame" aria-label="篇章目录">
    <h2><Compass size={16} />篇章目录</h2>
    <ol>{headings.map(heading => <li key={heading.id} data-depth={heading.depth}>
      <Link to={sectionRoute(route, heading.id)}>{heading.text}</Link>
    </li>)}</ol>
  </nav>
}

export function Backlinks({ page }: { page: PageMetadata }) {
  const sources = page.backlinks.map(slug => pageBySlug.get(slug)).filter((source): source is PageMetadata => !!source)
  if (!sources.length) return null
  return <section className="rpg-frame backlinks">
    <h2>档案回链</h2>
    <ul>{sources.map(source => <li key={source.slug}><Link to={source.route}>{source.title}</Link></li>)}</ul>
  </section>
}
