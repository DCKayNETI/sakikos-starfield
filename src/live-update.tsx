import { useEffect, useState } from 'react'
import { RefreshCw, Sparkles } from 'lucide-react'
import { asset } from './ui'

const notificationKey = 'live-update:lastNotifiedSha'

export function LiveUpdate() {
  const [newSha, setNewSha] = useState('')
  useEffect(() => {
    const localSha = document.querySelector<HTMLMetaElement>('meta[name="build-sha"]')?.content
    if (!localSha || localSha === 'BUILD_SHA_PLACEHOLDER') return
    let active = true
    let busy = false
    let notified = false
    const controller = new AbortController()

    async function check() {
      if (document.hidden || busy || notified) return
      busy = true
      try {
        const response = await fetch(asset('static/version.json') + '?cb=' + Date.now(), {
          cache: 'no-store', signal: controller.signal,
        })
        if (!response.ok) return
        const result = await response.json() as { sha?: string; builtAt?: string }
        const sha = result.sha
        if (!active || typeof sha !== 'string' || !sha || sha === localSha) return
        try {
          if (sessionStorage.getItem(notificationKey) === sha) return
          sessionStorage.setItem(notificationKey, sha)
        } catch { /* Storage can be unavailable in private contexts. */ }
        notified = true
        setNewSha(sha)
      } catch { /* The version endpoint is optional outside deployment. */ }
      finally { busy = false }
    }

    const interval = window.setInterval(check, 10 * 60 * 1000)
    document.addEventListener('visibilitychange', check)
    window.addEventListener('pageshow', check)
    if (document.readyState === 'complete') void check()
    else window.addEventListener('load', check)
    return () => {
      active = false
      controller.abort()
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('pageshow', check)
      window.removeEventListener('load', check)
    }
  }, [])

  async function reload() {
    try {
      if ('caches' in window) await Promise.all((await caches.keys()).map(key => caches.delete(key)))
    } finally { window.location.reload() }
  }

  return newSha && <button type="button" id="live-update-capsule" className="live-update rpg-button"
    title={newSha} onClick={() => void reload()}><Sparkles size={18} />乐团世界线已更新 · 点击无感刷新 <RefreshCw size={15} /></button>
}
