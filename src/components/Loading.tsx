import { useT } from '../language'
import { BrandMark } from './ui'

export function BrandSpinner({ label }: { label: string }) {
  return <span className="brand-spinner" role="status" aria-label={label}>
    <span className="spinner-orbit" aria-hidden="true" />
    <BrandMark size={17} />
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

export function PageSkeleton({ kind }: { kind: 'feed' | 'messages' }) {
  const t = useT()
  const loading = t(kind === 'messages' ? 'Memuat pesan…' : 'Memuat beranda…')
  return <section className={'page-skeleton skeleton-' + kind} aria-busy="true" aria-label={loading}>
    <div className="skeleton-header"><BrandSpinner label={loading} /><i className="skeleton-line" /></div>
    <div className="skeleton-list" aria-hidden="true">
      {Array.from({ length: kind === 'messages' ? 6 : 4 }, (_, index) => <div className="skeleton-row" key={index}>
        <i className="skeleton-avatar" />
        <div><i className="skeleton-line" /><i className="skeleton-line" /><i className="skeleton-line" /></div>
      </div>)}
    </div>
    {kind === 'messages' && <div className="skeleton-chat" aria-hidden="true"><i className="skeleton-line" /><i className="skeleton-line" /></div>}
  </section>
}
