import { useT, useTimeLabel } from '../language'
import { AnimatePresence, motion } from 'motion/react'
import { Menu } from 'glisse'
import type { MenuEntry } from 'glisse'
import { useContext, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Ban, Bookmark, Check, Ellipsis, Heart, MessageCircle, Pencil, Plus, Quote, Repeat2, Send, ShieldAlert, Trash2, VolumeX } from 'lucide-react'
import type { Post, User } from '../types'
import { PostMusic } from './PostMusic'
import { getTrack } from '../music'
import { StoryPhoto } from './StoryPhoto'
import { Avatar } from './ui'
import { EffectsContext } from './ReaderControls'
import { currentUserId } from '../data'

type Props = {
  post: Post
  showTopic?: boolean
  usersById: Record<string, User>
  followedIds: string[]
  onFollowAuthor: (userId: string) => void
  onLike: (id: string) => void
  onBookmark: (id: string) => void
  onRepost: (id: string) => void
  onOpen: (id: string) => void
  onReply: (id: string) => void
  onVote: (postId: string, optionId: string) => void
  onHide: (id: string) => void
  onEdit?: (id: string) => void
  onDelete?: (id: string) => void
  onMuteAuthor?: (userId: string) => void
  onBlockAuthor?: (userId: string) => void
  onQuote?: (id: string) => void
  onShare: (id: string) => void
  onToast: (text: string) => void
}

export default function PostCard({ post, showTopic = true, usersById, followedIds, onFollowAuthor, onLike, onBookmark, onRepost, onOpen, onReply, onVote, onHide, onEdit, onDelete, onMuteAuthor, onBlockAuthor, onQuote, onShare, onToast }: Props) {
  const t = useT()
  const timeLabel = useTimeLabel()
  const animatePress = useContext(EffectsContext)
  const [expanded, setExpanded] = useState(false)
  const [showFollowCheck, setShowFollowCheck] = useState(false)
  const author = usersById[post.userId] || usersById['u-1']
  const track = getTrack(post.musicId)
  const long = post.content.length > 250
  const content = long && !expanded ? post.content.slice(0, 246).trimEnd() + '…' : post.content
  const totalVotes = post.poll?.options.reduce((sum, option) => sum + option.votes, 0) || 0
  const isFollowingAuthor = followedIds.includes(author.id)

  useEffect(() => {
    if (!isFollowingAuthor || !showFollowCheck) return
    const timeout = window.setTimeout(() => setShowFollowCheck(false), 440)
    return () => window.clearTimeout(timeout)
  }, [isFollowingAuthor, showFollowCheck])

  const isMine = post.userId === currentUserId
  const actions: MenuEntry[] = isMine ? [
    { label: t('Edit cerita'), icon: <Pencil size={16} />, onSelect: () => onEdit?.(post.id) },
    { label: t('Hapus cerita'), icon: <Trash2 size={16} />, destructive: true, onSelect: () => onDelete?.(post.id) },
  ] : [
    { label: t('Senyapkan akun'), icon: <VolumeX size={16} />, onSelect: () => onMuteAuthor?.(post.userId) },
    { label: t('Blokir akun'), icon: <Ban size={16} />, destructive: true, onSelect: () => onBlockAuthor?.(post.userId) },
  ]
  const menuItems: MenuEntry[] = [
    { label: post.bookmarked ? t('Hapus dari tersimpan') : t('Simpan postingan'), icon: <Bookmark size={16} />, onSelect: () => onBookmark(post.id) },
    { label: t('Kutip dengan ceritamu'), icon: <Quote size={16} />, onSelect: () => onQuote?.(post.id) },
    { label: t('Kirim cerita'), icon: <Send size={16} />, onSelect: () => onShare(post.id) },
    'separator',
    ...actions,
    { label: t('Sembunyikan'), icon: <VolumeX size={16} />, onSelect: () => onHide(post.id) },
    { label: t('Laporkan'), icon: <ShieldAlert size={16} />, onSelect: () => onToast(t('Laporan diterima. Tim moderasi akan meninjaunya.')) },
  ]

  return (
    <article className="post-card" aria-label={t('Postingan dari ') + (post.anonymous ? t('Seseorang') : author.name)}>
      <div className="post-layout">
        {post.anonymous ? <span className="avatar avatar-md anonymous-avatar post-avatar" aria-label={t('Akun anonim')}>?</span> : <span className="post-avatar post-avatar-follow-wrap">
          <Link className="avatar-button post-avatar-follow-link" to={'/profile/' + author.username} aria-label={t('Buka profil ') + author.name}><Avatar user={author} /></Link>
          {!isMine && <AnimatePresence mode="wait" initial={false}>
            {!isFollowingAuthor ? <motion.button key="follow" type="button" className="post-avatar-follow" aria-label={t('Ikuti') + ' ' + author.name} whileTap={animatePress ? { scale: 1.2 } : undefined} initial={{ scale: .7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .35, opacity: 0 }} transition={{ type: 'spring', stiffness: 520, damping: 19 }} onClick={event => { event.stopPropagation(); setShowFollowCheck(true); onFollowAuthor(author.id) }}><Plus size={13} strokeWidth={2.5} /></motion.button> : showFollowCheck && <motion.span key="followed" className="post-avatar-follow post-avatar-follow-check" aria-label={t('Mengikuti') + ' ' + author.name} initial={{ scale: .55, opacity: 0 }} animate={{ scale: [ .55, 1.16, 1 ], opacity: 1 }} exit={{ scale: .25, opacity: 0 }} transition={{ duration: .2, ease: 'easeOut' }}><Check size={11} strokeWidth={3} /></motion.span>}
          </AnimatePresence>}
        </span>}
        <div className="post-main">
          <div className="post-topline">
            <div className="post-byline">
              {post.anonymous ? <span className="name-button">{t('Seseorang')}</span> : <Link className="name-button" to={'/profile/' + author.username}>{author.name}{author.verified && <span className="verified"><Check size={10} strokeWidth={3} /></span>}</Link>}
              <span className="muted">{post.anonymous ? '@anonim' : '@' + author.username}</span>
              <span className="meta-dot">·</span><span className="muted">{timeLabel(post.createdAt)}</span>
            </div>
            <Menu className="post-action-menu" aria-label={t('Menu postingan')} icon={<Ellipsis size={19} />} items={menuItems} />
          </div>

          {showTopic && post.topic && <button className="topic-chip" onClick={() => onOpen(post.id)}>#{post.topic}</button>}
          <div className="post-body" onClick={() => onOpen(post.id)}>
            {content && <p>{content}{long && <button className="text-link" onClick={(event) => { event.stopPropagation(); setExpanded((value) => !value) }}>{expanded ? t(' lebih sedikit') : t(' baca selengkapnya')}</button>}</p>}
            {track && <PostMusic track={track} />}
            {post.media && <StoryPhoto src={post.media} alt={t(post.mediaAlt || 'Foto yang dibagikan')} />}
          </div>

          {post.poll && <div className="poll-card">
            <div className="poll-question">{post.poll.question}</div>
            <div className="poll-options">
              {post.poll.options.map((option) => {
                const selected = post.poll?.votedOptionId === option.id
                const percentage = totalVotes ? Math.round(option.votes / totalVotes * 100) : 0
                return <button key={option.id} className={'poll-option ' + (selected ? 'poll-option-selected' : '')} onClick={() => onVote(post.id, option.id)}>
                  <span className="poll-fill" style={{ width: post.poll?.votedOptionId ? percentage + '%' : '0%' }} />
                  <span className="poll-option-label">{option.label}{selected && <Check size={14} />}</span>
                  {post.poll?.votedOptionId && <span className="poll-percent">{percentage}%</span>}
                </button>
              })}
            </div>
            <div className="poll-foot"><span>{post.poll.votedOptionId ? totalVotes + t(' suara') : t('Pilih satu jawaban')}</span><span>· {t(post.poll.closesAt)}</span></div>
          </div>}

          <div className="post-actions">
            <motion.button whileTap={animatePress ? { scale: 1.1 } : undefined} animate={animatePress && post.liked ? { scale: [1, 1.14, 1] } : { scale: 1 }} transition={{ type: 'spring', stiffness: 520, damping: 16 }} aria-pressed={post.liked} className={'post-action ' + (post.liked ? 'action-liked' : '')} onClick={() => onLike(post.id)} aria-label={post.liked ? t('Batal suka') : t('Suka cerita')}><motion.span animate={animatePress && post.liked ? { scale: [1, .72, 1.28, 1] } : { scale: 1 }} transition={{ duration: .36, ease: 'easeOut' }}><Heart size={18} fill={post.liked ? 'currentColor' : 'none'} /></motion.span><span>{formatCount(post.likes)}</span></motion.button>
            <motion.button whileTap={animatePress ? { scale: 0.88 } : undefined} transition={{ type: 'spring', stiffness: 500, damping: 18 }} className="post-action" onClick={() => onReply(post.id)} aria-label={t('Balas')}><MessageCircle size={18} /><span>{formatCount(post.replyCount)}</span></motion.button>
            <motion.button whileTap={animatePress ? { scale: 0.88 } : undefined} transition={{ type: 'spring', stiffness: 500, damping: 18 }} aria-pressed={post.reposted} className={'post-action ' + (post.reposted ? 'action-reposted' : '')} onClick={() => onRepost(post.id)} aria-label={t('Bagikan ulang')}><Repeat2 size={18} /><span>{formatCount(post.reposts)}</span></motion.button>
            <motion.button whileTap={animatePress ? { scale: 0.88 } : undefined} transition={{ type: 'spring', stiffness: 500, damping: 18 }} className="post-action" onClick={() => onShare(post.id)} aria-label={t('Kirim cerita')}><Send size={18} /></motion.button>
            <motion.button whileTap={animatePress ? { scale: 0.88 } : undefined} transition={{ type: 'spring', stiffness: 500, damping: 18 }} aria-pressed={post.bookmarked} className={'post-action ' + (post.bookmarked ? 'action-saved' : '')} onClick={() => onBookmark(post.id)} aria-label={post.bookmarked ? t('Hapus tersimpan') : t('Simpan')}><Bookmark size={18} fill={post.bookmarked ? 'currentColor' : 'none'} /></motion.button>
          </div>
        </div>
      </div>
    </article>
  )
}

function formatCount(value: number) {
  if (value < 1000) return String(value)
  return (value / 1000).toFixed(value >= 10000 ? 0 : 1).replace('.0', '') + ' rb'
}
