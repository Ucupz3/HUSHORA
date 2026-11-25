import { useEffect, useRef, useState } from 'react'
import { ChevronDown, MessageCircle, Plus } from 'lucide-react'
import type { Model } from '../App'
import type { Post } from '../types'
import { currentUserId } from '../data'
import { useT } from '../language'
import { AppTabs } from './AppTabs'
import PostCard from './PostCard'
import { ReaderButton } from './ReaderControls'
import { Avatar, EmptyState } from './ui'
import { FeedLoadStage } from './Loading'
import { afterStartup } from '../startupReady'

// Demo only: allow the orbit breakout and a full turn before the skeleton.
const DEMO_SPINNER_MS = 2800
const DEMO_READY_MS = 3050

export default function HomePage({ model }: { model: Model }) {
  const t = useT()
  const [limit, setLimit] = useState(12)
  const [feedPhase, setFeedPhase] = useState<'spinner' | 'skeleton' | 'ready'>('spinner')
  const [morePhase, setMorePhase] = useState<'idle' | 'spinner' | 'skeleton'>('idle')
  const skeletonTimer = useRef<number | undefined>(undefined)
  const feedTimer = useRef<number | undefined>(undefined)
  useEffect(() => {
    const stopWaiting = afterStartup(() => {
      skeletonTimer.current = window.setTimeout(() => setFeedPhase('skeleton'), DEMO_SPINNER_MS)
      feedTimer.current = window.setTimeout(() => setFeedPhase('ready'), DEMO_READY_MS)
    })
    return () => {
      stopWaiting()
      window.clearTimeout(skeletonTimer.current)
      window.clearTimeout(feedTimer.current)
    }
  }, [])
  let visible = model.posts.filter((post: Post) => !model.blockedIds.includes(post.userId) && !model.mutedIds.includes(post.userId))
  if (model.feedTab === 'Mengikuti') visible = visible.filter((post: Post) => model.followedIds.includes(post.userId) || post.userId === currentUserId)
  if (model.feedTab === 'Terbaru') visible = visible.sort((a: Post, b: Post) => ageInMinutes(a.createdAt) - ageInMinutes(b.createdAt))
  const loadMore = () => {
    if (morePhase !== 'idle') return
    setMorePhase('spinner')
    skeletonTimer.current = window.setTimeout(() => setMorePhase('skeleton'), DEMO_SPINNER_MS)
    feedTimer.current = window.setTimeout(() => {
      setLimit(current => current + 12)
      setMorePhase('idle')
    }, DEMO_READY_MS)
  }
  return <>
    <header className="reader-heading"><h1>{t('Beranda')}</h1></header>
    <AppTabs label={t('Urutan beranda')} className="home-tabs" tabs={['Untukmu', 'Mengikuti', 'Terbaru']}
      value={model.feedTab} onChange={tab => { model.setFeedTab(tab); setLimit(12) }}>
    <div className="quick-composer">
      <Avatar user={model.currentUser} />
      <button className="quick-composer-placeholder" onClick={() => model.openComposer()}>{t('Apa yang sedang kamu pikirkan?')}</button>
      <ReaderButton className="quick-compose-icon" aria-label={t('Tulis cerita')} icon={<Plus size={19} />}
        tint="var(--accent)" onClick={() => model.openComposer()} />
    </div>
    <div className="post-list">{feedPhase !== 'ready' ? <FeedLoadStage phase={feedPhase} rows={4} /> : visible.slice(0, limit).map((post: Post) => <PostCard key={post.id} post={post} showTopic={false} usersById={model.usersById} followedIds={model.followedIds} onFollowAuthor={model.toggleFollow} onLike={model.toggleLike} onBookmark={model.toggleBookmark} onRepost={model.toggleRepost} onOpen={model.goToPost} onReply={model.goToPost} onVote={model.votePoll} onHide={model.hidePost} onEdit={model.editPost} onDelete={model.deletePost} onMuteAuthor={model.muteAuthor} onBlockAuthor={model.blockAuthor} onQuote={model.quotePost} onShare={model.setSharedStoryId} onToast={model.setToast} />)}
      {morePhase !== 'idle' && <FeedLoadStage phase={morePhase} rows={3} />}
    </div>
    {feedPhase === 'ready' && morePhase === 'idle' && visible.length > limit && <button className="more-stories" onClick={loadMore}>{t('Tampilkan cerita lainnya')} <ChevronDown size={17} /></button>}
    {!visible.length && <EmptyState Icon={MessageCircle} title={t('Belum ada cerita')} copy={t('Ikuti orang dari Jelajahi untuk melihat cerita mereka di sini.')} />}
    </AppTabs>
  </>
}

function ageInMinutes(label: string) {
  if (label === 'baru saja') return 0
  const value = Number.parseFloat(label)
  if (label.endsWith('m')) return value
  if (label.endsWith('j')) return value * 60
  if (label.endsWith('h')) return value * 1440
  return Number.MAX_SAFE_INTEGER
}
