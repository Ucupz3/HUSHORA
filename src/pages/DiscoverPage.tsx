import { useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { AppModel } from '../appModel'
import { trendingTopics } from '../data'
import { useT } from '../language'
import type { Community, Post, User } from '../types'
import { CommunityCard } from '../components/community/CommunityCard'
import { PageHeader } from '../components/layout/PageHeader'
import { PageContentLoading } from '../components/Loading'
import { PersonRow } from '../components/PersonRow'
import PostCard from '../components/PostCard'
import { EmptyState, SectionLabel } from '../components/ui'
import { apiRequest } from '../lib/api'

export default function DiscoverPage({ model }: { model: AppModel }) {
  const t = useT()
  const navigate = useNavigate()
  const query = model.searchQuery.trim().toLowerCase()
  const [serverResults, setServerResults] = useState<{ people: User[]; posts: Post[] } | null>(null)

  useEffect(() => {
    let active = true
    const suffix = query ? `?q=${encodeURIComponent(query)}` : ''
    void apiRequest<{ people: User[]; posts: Post[]; users: User[]; trending: unknown[] }>(`/discover${suffix}`)
      .then(data => { if (active) setServerResults({ people: data.people, posts: data.posts }) })
      .catch(() => { if (active) setServerResults(null) })
    return () => { active = false }
  }, [query])

  const discoverPosts = (serverResults?.posts ?? model.posts).filter(
    post => !model.blockedIds.includes(post.userId) && !model.mutedIds.includes(post.userId),
  )
  const results = query
    ? discoverPosts.filter(post => {
        const author = model.usersById[post.userId]
        return (post.content + ' ' + post.topic + ' ' + (author?.name || '') + ' ' + (author?.username || ''))
          .toLowerCase()
          .includes(query.replace(/^#/, ''))
      })
    : discoverPosts.slice(0, 6)

  const people = (serverResults?.people ?? Object.values(model.usersById)).filter(
    user =>
      user.id !== model.currentUser.id &&
      !model.blockedIds.includes(user.id) &&
      (user.name + user.username + user.bio + user.interests.join(' ')).toLowerCase().includes(query),
  )

  return (
    <>
      <PageHeader title={t('Jelajahi')} />
      <div className="discover-search">
        <Search size={19} aria-hidden="true" />
        <input
          id="discover-query"
          type="search"
          aria-label={t('Cari orang, topik, atau cerita')}
          autoFocus
          value={model.searchQuery}
          onChange={event => model.setSearchQuery(event.target.value)}
          placeholder={t('Cari orang, topik, cerita...')}
        />
        {query && (
          <button
            type="button"
            className="icon-button quiet"
            onClick={() => {
              model.setSearchQuery('')
              document.getElementById('discover-query')?.focus()
            }}
            aria-label={t('Hapus pencarian')}
          >
            <X size={17} />
          </button>
        )}
      </div>

      <PageContentLoading kind="discover">
        {!query && (
          <section className="discover-block">
            <SectionLabel
              action={
                <button className="quiet-link" onClick={() => model.setToast(t('Topik diperbarui setiap hari'))}>
                  {t('Tren hari ini')}
                </button>
              }
            >
              {t('Percakapan pilihan')}
            </SectionLabel>
            <div className="trending-grid">
              {trendingTopics.slice(0, 6).map((item, index) => (
                <button key={item.tag} className="trending-card" onClick={() => model.setSearchQuery(item.tag)}>
                  <span className="trending-index">0{index + 1} · {item.posts} {t('obrolan')}</span>
                  <strong>#{item.tag}</strong>
                  <small>{item.note}</small>
                </button>
              ))}
            </div>
          </section>
        )}

        {!query && (
          <section className="discover-block">
            <SectionLabel action={<button className="quiet-link" onClick={() => navigate('/communities')}>{t('Lihat semua')}</button>}>
              {t('Komunitas buat disinggahi')}
            </SectionLabel>
            <div className="community-horizontal">
              {model.communities.slice(0, 3).map((community: Community) => (
                <CommunityCard key={community.id} community={community} model={model} compact />
              ))}
            </div>
          </section>
        )}

        {query && (
          <section className="discover-block">
            <SectionLabel>{t('Orang')}</SectionLabel>
            {people.length ? (
              <div className="people-result-list">
                {people.slice(0, 6).map(user => <PersonRow key={user.id} user={user} model={model} />)}
              </div>
            ) : (
              <p className="muted empty-inline">{t('Belum ada orang yang cocok dengan pencarian ini.')}</p>
            )}
          </section>
        )}

        <section className="discover-block">
          <SectionLabel>{query ? t('Cerita yang cocok') : t('Mungkin kamu suka')}</SectionLabel>
          {results.length ? (
            <div className="post-list compact-list">
              {results.slice(0, 12).map((post: Post) => (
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
            <EmptyState Icon={Search} title={t('Belum ada hasil')} copy={t('Coba kata lain atau jelajahi topik yang sedang ramai.')} />
          )}
        </section>
      </PageContentLoading>
    </>
  )
}
