import { use } from 'react'
import catalog from './generated/content-catalog.json'
import { archiveLoaders } from './generated/load-pages'
import type { CharacterId } from './data/characters'

export interface Heading {
  id: string
  text: string
  depth: number
}

export interface ArchiveEntry {
  id: string
  timestamp: string
  title: string
  date: string | null
  author: CharacterId | null
  unlock: string | null
  html: string
}

export interface PageMetadata {
  slug: string
  route: string
  title: string
  preview: string
  tags: string[]
  aliases: string[]
  toc: Heading[]
  backlinks: string[]
  entryCount: number
  chronology: Pick<ArchiveEntry, 'id' | 'title' | 'date' | 'unlock'>[]
}

interface Archive {
  html: string
  introHtml: string
  entries: ArchiveEntry[]
}

export type Page = PageMetadata & Archive

export const { pages, resolution } = catalog as { pages: PageMetadata[]; resolution: Record<string, string> }
export const pageBySlug = new Map(pages.map(page => [page.slug, page]))
export const pageByRoute = new Map(pages.map(page => [page.route, page]))
export const volumes = pages.filter(page => page.route.startsWith('/chronicles/')).sort((a, b) => b.route.localeCompare(a.route))
export const datedChronicles = volumes.flatMap(page => page.chronology.map(entry => ({ ...entry, route: sectionRoute(page.route, entry.id) })))
  .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''))

const archivePromises = new Map<string, Promise<Archive>>()
const loaders: Record<string, () => Promise<unknown>> = archiveLoaders

export function useArchive(metadata?: PageMetadata): Page | undefined {
  if (!metadata) return
  let promise = archivePromises.get(metadata.slug)
  if (!promise) {
    promise = loaders[metadata.slug]() as Promise<Archive>
    archivePromises.set(metadata.slug, promise)
  }
  return { ...metadata, ...use(promise) }
}

export function sectionRoute(route: string, id: string) {
  return route + (route.includes('?') ? '&' : '?') + 'section=' + encodeURIComponent(id)
}

export function latestChronicle(now: number) {
  return datedChronicles.find(entry => entry.date && Date.parse(entry.date) <= now && (!entry.unlock || Date.parse(entry.unlock) <= now))
}

export function pageRoute(pathname: string) {
  return pageByRoute.get(pathname) ?? pages.find(page => {
    try { return decodeURIComponent(page.route) === decodeURIComponent(pathname) } catch { return false }
  })
}
