import { ArrowLeft, Bell, Ellipsis, MessageCircle } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import type { AppModel } from '../appModel'
import { useT } from '../language'
import type { Post } from '../types'
import { PageContentLoading } from '../components/Loading'
import PostCard from '../components/PostCard'
import { ThreadReplies } from '../components/ThreadReplies'
import { EmptyState } from '../components/ui'

function getThreadViews(post: Post) {
  const seed = [...post.id].reduce((total, char) => total + char.charCodeAt(0), 0)
  return 919 + ((seed * 37 + post.likes * 19 + post.replyCount * 53) % 9081)
}

export default function PostPage({ model }: { model: AppModel }) {
  const t = useT()
  const { postId = '' } = useParams()
  const post = model.posts.find(item => item.id === postId)

  if (!post) {
    return (
      <EmptyState
        Icon={MessageCircle}
        title={t('Cerita tidak ditemukan')}
        copy={t('Postingan ini mungkin sudah dihapus atau tidak tersedia.')}
        action={<Link className="button button-outline button-small" to="/home">{t('Kembali ke beranda')}</Link>}
      />
    )
  }

  const views = getThreadViews(post)

  return (
    <>
      <div className="thread-back">
        <Link to="/home" className="thread-back-button" aria-label={t('Kembali')}>
          <ArrowLeft size={22} />
        </Link>
        <div className="thread-title">
          <strong>{t('Cerita')}</strong>
          <small>{views.toLocaleString()} {t('tayangan')}</small>
        </div>
        <button
          className="thread-head-action"
          aria-label={t('Aktivitas cerita')}
          onClick={() => model.setToast(t('Notifikasi thread diaktifkan'))}
        >
          <Bell size={21} />
        </button>
        <button
          className="thread-head-action"
          aria-label={t('Opsi cerita')}
          onClick={() => model.setToast(t('Opsi thread'))}
        >
          <Ellipsis size={22} />
        </button>
      </div>
      <PageContentLoading kind="thread">
        <PostCard
          post={post}
          currentUserId={model.currentUser.id}
          usersById={model.usersById}
          followedIds={model.followedIds}
          onFollowAuthor={model.toggleFollow}
          onLike={model.toggleLike}
          onBookmark={model.toggleBookmark}
          onRepost={model.toggleRepost}
          onOpen={model.goToPost}
          onReply={() => document.getElementById('reply-box')?.focus()}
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
        <ThreadReplies
          key={post.id}
          post={post}
          currentUser={model.currentUser}
          usersById={model.usersById}
          onSubmit={(text, parentId) => model.addReply(post.id, text, parentId)}
        />
      </PageContentLoading>
    </>
  )
}
