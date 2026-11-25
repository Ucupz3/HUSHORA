import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { afterStartup } from '../startupReady'
import { useT } from '../language'
import { BrandMark } from './ui'

export const FEED_SPINNER_MS = 1900
export const FEED_READY_MS = 2100

export function BrandSpinner({ label }: { label: string }) {
  return <span className="brand-spinner" role="status" aria-label={label}>
    <BrandMark size={30} mode="loading" />
  </span>
}

export function FeedLoadStage({ phase, rows = 4 }: { phase: 'spinner' | 'skeleton'; rows?: number }) {
  const t = useT()
  const loading = t('Memuat cerita…')
  if (phase === 'spinner') return <div className="feed-load-center" role="status" aria-label={loading} aria-busy="true">
    <BrandSpinner label={loading} />
  </div>
  return <div className="feed-load-skeleton" role="status" aria-label={loading} aria-busy="true">
    {Array.from({ length: rows }, (_, index) => <div className="skeleton-row" key={index} aria-hidden="true">
      <i className="skeleton-avatar" />
      <div><i className="skeleton-line" /><i className="skeleton-line" /><i className="skeleton-line" /></div>
    </div>)}
  </div>
}

export type PageLoadKind = 'messages' | 'discover' | 'communities' | 'activity' | 'profile' | 'settings' | 'saved' | 'drafts' | 'thread'

const PAGE_SPINNER_MS = 2800
const PAGE_READY_MS = 3050

const PageLoadContext = createContext<'spinner' | 'skeleton' | 'ready'>('ready')
const loadedRoutePaths = new Set<string>()

export function ApiPageLoader({ kind, children }: { kind: PageLoadKind; children: ReactNode }) {
  const { pathname } = useLocation()
  const [phase, setPhase] = useState<'spinner' | 'skeleton' | 'ready'>(() => loadedRoutePaths.has(pathname) ? 'ready' : 'spinner')
  const t = useT()
  useEffect(() => {
    if (loadedRoutePaths.has(pathname)) {
      setPhase('ready')
      return
    }
    let spinnerTimer: number | undefined
    let readyTimer: number | undefined
    const stopWaiting = afterStartup(() => {
      spinnerTimer = window.setTimeout(() => setPhase('skeleton'), FEED_SPINNER_MS)
      readyTimer = window.setTimeout(() => {
        loadedRoutePaths.add(pathname)
        setPhase('ready')
      }, FEED_READY_MS)
    })
    return () => { stopWaiting(); window.clearTimeout(spinnerTimer); window.clearTimeout(readyTimer) }
  }, [kind, pathname])
  return <PageLoadContext.Provider value={phase}>{children}</PageLoadContext.Provider>
}

function CommunitySkeletonCards({ count = 4 }: { count?: number }) {
  return <div className="community-skeleton-grid" aria-hidden="true">
    {Array.from({ length: count }, (_, index) => <article className="community-skeleton-card" key={index}>
      <div className="community-skeleton-cover"><i /><i /></div>
      <div className="community-skeleton-body">
        <div className="community-skeleton-title"><i /><i /></div>
        <i className="community-skeleton-description" />
        {index % 2 === 0 && <i className="community-skeleton-description community-skeleton-description-short" />}
        <div className="community-skeleton-meta"><i /><i /></div>
      </div>
    </article>)}
  </div>
}

export function PageContentLoading({ kind, children }: { kind: PageLoadKind; children: ReactNode }) {
  const phase = useContext(PageLoadContext)
  const t = useT()
  if (phase === 'ready') return children
  if (phase === 'spinner') return <div className="api-content-spinner" role="status" aria-busy="true"><BrandSpinner label={t('Memuat halaman…')} /></div>
  return <section className={'api-content-skeleton api-skeleton-' + kind} role="status" aria-label={t('Memuat halaman…')} aria-busy="true">
    {kind === 'communities' ? <CommunitySkeletonCards /> : <>
      {Array.from({ length: kind === 'activity' || kind === 'messages' ? 4 : 3 }, (_, index) => <div className="skeleton-row" key={index}>
        <i className="skeleton-avatar" /><div><i className="skeleton-line" /><i className="skeleton-line" /><i className="skeleton-line" /></div>
      </div>)}
      {kind === 'discover' && <div className="skeleton-cards">{Array.from({ length: 2 }, (_, index) => <div className="skeleton-card" key={index}><i className="skeleton-line" /><i className="skeleton-line" /><i className="skeleton-line" /></div>)}</div>}
    </>}
  </section>
}

export function PageSkeleton({ kind }: { kind: PageLoadKind | 'feed' }) {
  const t = useT()
  const loading = t(kind === 'messages' ? 'Memuat pesan…' : kind === 'feed' ? 'Memuat beranda…' : 'Memuat halaman…')
  return <section className={'page-skeleton skeleton-' + kind} aria-busy="true" aria-label={loading}>
    <div className="skeleton-header"><BrandSpinner label={loading} /><i className="skeleton-line" /></div>
    {kind === 'communities' ? <CommunitySkeletonCards /> : <>
      <div className="skeleton-list" aria-hidden="true">
        {Array.from({ length: kind === 'messages' ? 6 : kind === 'activity' ? 5 : 3 }, (_, index) => <div className="skeleton-row" key={index}>
          <i className="skeleton-avatar" />
          <div><i className="skeleton-line" /><i className="skeleton-line" /><i className="skeleton-line" /></div>
        </div>)}
      </div>
      {kind === 'messages' && <div className="skeleton-chat" aria-hidden="true"><i className="skeleton-line" /><i className="skeleton-line" /></div>}
      {kind === 'profile' && <div className="skeleton-profile" aria-hidden="true"><i className="skeleton-avatar" /><i className="skeleton-line" /><i className="skeleton-line" /></div>}
      {kind === 'discover' && <div className="skeleton-cards" aria-hidden="true">{Array.from({ length: 4 }, (_, index) => <div className="skeleton-card" key={index}><i className="skeleton-line" /><i className="skeleton-line" /><i className="skeleton-line" /></div>)}</div>}
    </>}
  </section>
}
