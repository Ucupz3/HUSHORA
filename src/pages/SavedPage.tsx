import { Bookmark, BookmarkPlus, Plus } from 'lucide-react'
import type { AppModel } from '../appModel'
import { useT } from '../language'
import type { Post } from '../types'
import { AppTabs } from '../components/AppTabs'
import { PageHeader } from '../components/layout/PageHeader'
import { PageContentLoading } from '../components/Loading'
import PostCard from '../components/PostCard'
import { EmptyState } from '../components/ui'

export default function SavedPage({ model }: { model: AppModel }) {
  const t = useT()
  const posts = model.posts.filter(
    post => (model.savedCollections[model.selectedCollection] || []).includes(post.id) && !model.blockedIds.includes(post.userId),
  )

  return (
    <>
      <PageHeader
        title={t('Tersimpan')}
        action={
          <button
            className="icon-button quiet"
            aria-label={t('Buat koleksi')}
            onClick={() => document.getElementById('collection-name')?.focus()}
          >
            <Plus size={19} />
          </button>
        }
      />
      <p className="page-intro">{t('Simpan cerita yang ingin kamu baca lagi, tanpa batas waktu.')}</p>
      <form
        className="collection-create"
        onSubmit={event => { event.preventDefault(); model.createCollection() }}
      >
        <input
          id="collection-name"
          value={model.newCollection}
          onChange={event => model.setNewCollection(event.target.value)}
          placeholder={t('Nama koleksi baru')}
        />
        <button className="button button-outline button-small" type="submit">
          <Plus size={15} />{t('Buat koleksi')}
        </button>
      </form>
      <AppTabs
        label={t('Koleksi tersimpan')}
        className="collection-tabs"
        tabs={model.collections.map(collection => ({
          value: collection,
          label: (
            <>
              <span className="collection-name" title={t(collection)}>{t(collection)}</span>
              <span className="following-count">{(model.savedCollections[collection] || []).length}</span>
            </>
          ),
        }))}
        value={model.selectedCollection}
        onChange={model.setSelectedCollection}
      >
        <PageContentLoading kind="saved">
          {posts.length ? (
            <div className="post-list">
              {posts.map((post: Post) => (
                <div key={post.id}>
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
                  <div className="save-to-collection">
                    <span>{t('Tambah ke koleksi')}</span>
                    {model.collections
                      .filter(name => name !== model.selectedCollection)
                      .map(name => (
                        <button key={name} onClick={() => model.addToCollection(post.id, name)}>
                          <BookmarkPlus size={14} />{t(name)}
                        </button>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              Icon={Bookmark}
              title={t('Belum ada yang disimpan')}
              copy={t('Tekan ikon simpan di cerita mana pun. Cerita itu akan menunggumu di sini.')}
            />
          )}
        </PageContentLoading>
      </AppTabs>
    </>
  )
}
