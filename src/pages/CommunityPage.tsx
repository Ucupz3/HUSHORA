import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { ArrowLeft, MessageCircle, PenLine, UsersRound } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import type { AppModel } from '../appModel'
import { useT } from '../language'
import { formatCount } from '../lib/storage'
import type { Post } from '../types'
import { communityIcons, resolveCommunityVisual } from '../utils/communityVisuals'
import { PageContentLoading } from '../components/Loading'
import PostCard from '../components/PostCard'
import { Avatar, EmptyState, SectionLabel } from '../components/ui'

export default function CommunityPage({ model }: { model: AppModel }) {
  const t = useT()
  const { slug = '' } = useParams()
  const coverRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: coverRef, offset: ['start start', 'end start'] })
  const coverParallax = useTransform(scrollYProgress, [0, 1], [0, 16])

  const community = model.communities.find(item => item.slug === slug)
  const posts = community
    ? model.posts.filter(
        post =>
          !model.blockedIds.includes(post.userId) &&
          !model.mutedIds.includes(post.userId) &&
          (post.communityId === community.id || post.topic === community.topic),
      )
    : []

  if (!community) {
    return (
      <EmptyState
        Icon={UsersRound}
        title={t('Ruang tidak ditemukan')}
        copy={t('Komunitas ini mungkin sudah tidak tersedia.')}
      />
    )
  }

  const visual = resolveCommunityVisual(community)
  const CommunityIcon = communityIcons[visual.icon] || MessageCircle

  return (
    <>
      <div ref={coverRef} className={'community-cover community-detail-cover cover-color-' + visual.color + ' ' + visual.cover}>
        <motion.span className="community-cover-parallax" style={{ y: coverParallax }} aria-hidden="true" />
        <Link className="cover-back" to="/communities"><ArrowLeft size={18} />{t('Semua komunitas')}</Link>
        <span className="cover-symbol"><CommunityIcon size={21} strokeWidth={1.8} /></span>
        <span className="cover-title">{community.name}</span>
      </div>
      <div className="community-detail-heading">
        <div>
          <h1>{community.name}</h1>
          <span>unsaid.id/c/{community.slug}</span>
        </div>
        <button
          className={'button ' + (model.joinedIds.includes(community.id) ? 'button-following' : 'button-primary')}
          onClick={() => model.toggleCommunity(community.id)}
        >
          {model.joinedIds.includes(community.id) ? t('Diikuti') : t('Gabung ruang')}
        </button>
      </div>
      <p className="community-detail-description">{community.description}</p>
      <div className="community-detail-stats">
        <span><strong>{formatCount(community.members)}</strong> {t('anggota')}</span>
        <span><strong>{community.postsToday}</strong> {t('cerita hari ini')}</span>
        <span>{t('Topik')} <strong>#{community.topic}</strong></span>
      </div>
      <div className="quick-composer">
        <Avatar user={model.currentUser} />
        <button
          className="quick-composer-placeholder"
          onClick={() => { model.setComposeTopic(community.topic); model.openComposer('', community.id) }}
        >
          {t('Bagikan sesuatu ke ruang ini')}
        </button>
        <button
          className="quick-compose-icon"
          onClick={() => { model.setComposeTopic(community.topic); model.openComposer('', community.id) }}
          aria-label={t('Tulis cerita')}
        >
          <PenLine size={18} />
        </button>
      </div>
      <PageContentLoading kind="communities">
        <SectionLabel>{t('Obrolan terbaru')}</SectionLabel>
        {posts.length ? (
          <div className="post-list">
            {posts.slice(0, 20).map((post: Post) => (
              <PostCard
                key={post.id}
                post={post}
                currentUserId={model.currentUser.id}
                usersById={model.usersById}
                followedIds={model.followedIds}
                onFollowAuthor={model.toggleFollow}
                onLike={model.toggleLike}
                onBookmark={model.toggleBookmark}
                onRepost={model.toggleRepost}
                onOpen={model.goToPost}
                onReply={model.goToPost}
                onVote={model.votePoll}
                onHide={model.hidePost}
                onEdit={model.editPost}
                onDelete={model.deletePost}
                onMuteAuthor={model.muteAuthor}
                onBlockAuthor={model.blockAuthor}
                onQuote={model.quotePost}
                onShare={model.setSharedStoryId}
                onToast={model.setToast}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            Icon={MessageCircle}
            title={t('Jadi yang pertama bercerita')}
            copy={t('Ruang ini masih tenang. Mulai obrolan kecil hari ini.')}
          />
        )}
      </PageContentLoading>
    </>
  )
}
