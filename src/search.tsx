import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ArrowDown, ArrowUp, CornerDownLeft, Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { asset, Modal } from './ui'

interface SearchRecord {
  title: string
  content: string
  route: string
  aliases?: string[]
  tags?: string[]
}

let indexPromise: Promise<SearchRecord[]> | undefined
function getIndex() {
  indexPromise ??= fetch(asset('static/contentIndex.json')).then(response => {
    if (!response.ok) throw new Error('Search index unavailable')
    return response.json() as Promise<Record<string, SearchRecord>>
  }).then(data => Object.values(data)).catch(error => {
    indexPromise = undefined
    throw error
  })
  return indexPromise
}

function excerpt(content: string, terms: string[]) {
  const first = terms[0] ? content.toLowerCase().indexOf(terms[0]) : -1
  const start = Math.max(0, first - 18)
  const cleaned = content.slice(start, start + 105).trim().replace(/\s+/g, ' ')
  return (start ? '…' : '') + cleaned + (content.length > start + 105 ? '…' : '')
}

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const [index, setIndex] = useState<SearchRecord[]>([])
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const navigate = useNavigate()
  const list = useRef<HTMLDivElement>(null)
  const terms = query.trim().normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean)

  useEffect(() => {
    let active = true
    void getIndex().then(records => {
      if (active) { setIndex(records); setState('ready') }
    }).catch(() => { if (active) setState('error') })
    return () => { active = false }
  }, [])

  const results = index.map(record => {
    const metadata = [record.title, ...record.aliases ?? [], ...record.tags ?? []].join(' ').normalize('NFKC').toLowerCase()
    const body = record.content.toLowerCase()
    return { record, score: terms.reduce((score, term) =>
      score + (metadata.includes(term) ? 4 : body.includes(term) ? 1 : -Infinity), 0) }
  }).filter(item => Number.isFinite(item.score)).sort((a, b) => b.score - a.score).slice(0, 14)

  useEffect(() => {
    list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [selected])

  function open(record: SearchRecord) {
    onClose()
    navigate(record.route)
  }

  function keyboard(event: KeyboardEvent<HTMLInputElement>) {
    if (!results.length) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setSelected((selected + step + results.length) % results.length)
    } else if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
      event.preventDefault()
      open(results[selected].record)
    }
  }

  return <Modal title="档案检索" className="command-palette" onClose={onClose}>
    <label className="search-input"><Search size={21} />
      <input autoFocus placeholder="检索世界书、角色或日记…" aria-label="档案检索" role="combobox"
        aria-controls="search-results" aria-expanded={true} aria-activedescendant={results.length ? 'search-hit-' + selected : undefined}
        value={query} onChange={event => { setQuery(event.target.value); setSelected(0) }} onKeyDown={keyboard} />
    </label>
    <div id="search-results" className="search-results" ref={list} role="listbox" aria-label="检索结果">
      {results.map(({ record }, index) => <button type="button" key={record.route} id={'search-hit-' + index} role="option"
        aria-selected={selected === index} onMouseEnter={() => setSelected(index)} onClick={() => open(record)}>
        <strong>{record.title}</strong><span>{excerpt(record.content, terms)}</span>
      </button>)}
      {!results.length && <p role="status">{state === 'loading' ? '正在读取星轨索引…' : state === 'error' ? '暂时无法读取索引。' : '没有找到相符的档案。'}</p>}
    </div>
    <div className="search-keys"><ArrowUp size={13} /><ArrowDown size={13} /> 选择 <CornerDownLeft size={13} /> 打开 <kbd>Esc</kbd> 关闭</div>
  </Modal>
}
