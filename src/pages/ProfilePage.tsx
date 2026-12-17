import {
  Ban,
  CalendarDays,
  Check,
  Heart,
  MessageCircle,
  PenLine,
  Settings2,
  UserRound,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import type { AppModel } from '../appModel'
import { currentUserId, users } from '../data'
import { useT } from '../language'
import { formatCount } from '../lib/storage'
import type { Post } from '../types'
import { AppTabs } from '../components/AppTabs'
import { PageContentLoading } from '../components/Loading'
import PostCard from '../components/PostCard'
import { Avatar, EmptyState } from '../components/ui'

function MapPinIcon() {
  return <span className="tiny-location">⌖</span>
}

export default function ProfilePage({ model }: { model: AppModel }) {
  const t = useT()
  const { username } = useParams()
  const navigate = useNavigate()
  const foundUser = username ? users.find(user => user.username === username) : model.currentUser
  const profileUser = foundUser?.id === currentUserId ? model.currentUser : foundUser

  if (!profileUser) {
    return (
      <EmptyState
        Icon={UserRound}
        title={t('Profil tidak ditemukan')}
        copy={t('Akun yang kamu cari mungkin sudah tidak tersedia.')}
      />
    )
  }

  if (model.blockedIds.includes(profileUser.id)) {
    return (
      <EmptyState
        Icon={Ban}
        title={t('Akun ini kamu blokir')}
        copy={t('Ceritanya disembunyikan dari pengalaman Unsaid di perangkat ini.')}
        action={
          <button className="button button-outline button-small" onClick={() => model.unblockAuthor(profileUser.id)}>
            {t('Buka blokir')}
          </button>
        }
      />
    )
  }

  const isMine = profileUser.id === currentUserId
  const userPosts = model.posts.filter(post => post.userId === profileUser.id)
  const filtered =
    model.profileTab === 'Suka'
      ? isMine
        ? model.posts.filter(post => post.liked && !model.blockedIds.includes(post.userId))
        : []
      : model.profileTab === 'Balasan'
        ? userPosts.filter(post => post.replies.length > 0)
        : model.profileTab === 'Media'
          ? userPosts.filter(post => post.media)
          : userPosts

  return (
    <>
      <div className="profile-header-actions">
        <Avatar user={profileUser} size="lg" className="profile-avatar" />
        <div className="profile-buttons">
          {isMine ? (
            <>
              <button className="button button-outline button-small" onClick={() => model.setProfileModalOpen(true)}>
                {t('Edit profil')}
              </button>
              <Link className="icon-button quiet profile-more" to="/settings" aria-label={t('Pengaturan')}>
                <Settings2 size={19} />
              </Link>
            </>
          ) : (
            <>
              <button
                className={'button button-small ' + (model.followedIds.includes(profileUser.id) ? 'button-following' : 'button-primary')}
                onClick={() => model.toggleFollow(profileUser.id)}
              >
                {model.followedIds.includes(profileUser.id) ? t('Mengikuti') : t('Ikuti')}
              </button>
              <button
                className="button button-outline button-small profile-message-button"
                onClick={() => { model.startConversation(profileUser.id); navigate('/messages') }}
              >
                <MessageCircle size={16} />{t('Kirim pesan')}
              </button>
            </>
          )}
        </div>
      </div>

      <div className="profile-info">
        <h1>
          {profileUser.name}
          {profileUser.verified && <span className="verified"><Check size={10} strokeWidth={3} /></span>}
        </h1>
        <span className="profile-handle">@{profileUser.username}</span>
        <p>{profileUser.id === currentUserId ? model.profileEdit.bio : profileUser.bio}</p>
        <div className="profile-meta">
          <span><CalendarDays size={14} />{t('Bergabung Oktober 2025')}</span>
          <span><MapPinIcon />Indonesia</span>
        </div>
        <div className="profile-follow-stats">
          <button onClick={() => model.setToast(t('Daftar pengikut siap ditampilkan di versi berikutnya'))}>
            <strong>{formatCount(246)}</strong> {t('mengikuti')}
          </button>
          <button onClick={() => model.setToast(t('Daftar pengikut siap ditampilkan di versi berikutnya'))}>
            <strong>{formatCount(831)}</strong> {t('pengikut')}
          </button>
        </div>
      </div>

      {profileUser.interests?.length > 0 && (
        <section className="profile-interests" aria-label={t('Minat')}>
          <h2>{t('Minat')}</h2>
          <div className="profile-interest-list">
            {profileUser.interests.map(interest => (
              <span className="profile-interest-chip" key={interest}>{interest}</span>
            ))}
          </div>
        </section>
      )}

      <AppTabs
        label={t('Konten profil')}
        tabs={['Postingan', 'Balasan', 'Media', 'Suka']}
        value={model.profileTab}
        onChange={model.setProfileTab}
      >
        <PageContentLoading kind="profile">
          {model.profileTab === 'Suka' && !filtered.length ? (
            <EmptyState Icon={Heart} title={t('Belum ada cerita yang disukai')} copy={t('Cerita yang kamu suka akan muncul di sini.')} />
          ) : filtered.length ? (
            <div className="post-list">
              {filtered.map((post: Post) => (
                <PostCard
                  key={post.id}
                  post={post}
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
              Icon={isMine ? PenLine : MessageCircle}
              title={isMine ? t('Belum ada cerita di bagian ini') : t('Belum ada cerita')}
              copy={isMine ? t('Bagikan satu hal kecil yang sedang kamu pikirkan.') : t('Saat ada cerita baru, kamu akan menemukannya di sini.')}
              action={
                isMine ? (
                  <button className="button button-primary button-small" onClick={() => model.openComposer()}>
                    {t('Tulis cerita')}
                  </button>
                ) : undefined
              }
            />
          )}
        </PageContentLoading>
      </AppTabs>
    </>
  )
}