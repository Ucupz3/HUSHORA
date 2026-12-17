import { useState } from 'react'
import { Bell } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { AppModel } from '../appModel'
import { useT, useTimeLabel } from '../language'
import type { ActivityItem } from '../types'
import { AppTabs } from '../components/AppTabs'
import { PageHeader } from '../components/layout/PageHeader'
import { PageContentLoading } from '../components/Loading'
import { Avatar, EmptyState } from '../components/ui'

function ActivityRow({ item, model, onOpen }: { item: ActivityItem; model: AppModel; onOpen: () => void }) {
  const t = useT()
  const timeLabel = useTimeLabel()
  const actor = model.usersById[item.actorId] || model.usersById['u-1']
  const text =
    item.type === 'like'
      ? t('menyukai ceritamu')
      : item.type === 'reply'
        ? t('membalas ceritamu')
        : item.type === 'follow'
          ? t('mulai mengikutimu')
          : item.type === 'repost'
            ? t('membagikan ulang ceritamu')
            : item.type === 'mention'
              ? t('menyebutmu dalam percakapan')
              : item.text || t('membagikan kabar komunitas')

  return (
    <button className={'activity-row ' + (!item.read ? 'activity-unread' : '')} onClick={onOpen}>
      <Avatar user={actor} size="sm" />
      <span className="activity-copy">
        <span><strong>{actor.name}</strong> {text} <time>{timeLabel(item.createdAt)}</time></span>
        {item.text && item.type !== 'community' && <small>“{item.text}”</small>}
        {item.postId && (
          <small className="activity-post-preview">
            {model.posts.find(post => post.id === item.postId)?.content.slice(0, 80)}…
          </small>
        )}
      </span>
      {!item.read && <i className="unread-dot" />}
    </button>
  )
}

export default function ActivityPage({ model }: { model: AppModel }) {
  const t = useT()
  const [tab, setTab] = useState('Semua')
  const navigate = useNavigate()
  const visible = model.activity.filter(
    item => tab === 'Semua' || (tab === 'Sebutan' && item.type === 'mention') || (tab === 'Mengikuti' && item.type === 'follow'),
  )

  const openItem = (item: ActivityItem) => {
    model.toggleActivityRead(item.id)
    if (item.postId) navigate('/post/' + item.postId)
    else if (item.type === 'follow') navigate('/profile/' + model.usersById[item.actorId]?.username)
    else if (item.type === 'community') navigate('/communities')
  }

  return (
    <>
      <PageHeader
        title={t('Aktivitas')}
        action={<button className="quiet-link" onClick={model.markAllRead}>{t('Tandai semua dibaca')}</button>}
      />
      <AppTabs
        label={t('Jenis aktivitas')}
        tabs={[
          { value: 'Semua', label: <>{t('Semua')} {model.unreadActivity > 0 && <span className="unread-dot" />}</> },
          'Sebutan',
          'Mengikuti',
        ]}
        value={tab}
        onChange={setTab}
      >
        <PageContentLoading kind="activity">
          <div className="activity-list">
            {visible.length ? (
              visible.map(item => <ActivityRow key={item.id} item={item} model={model} onOpen={() => openItem(item)} />)
            ) : (
              <EmptyState
                Icon={Bell}
                title={t('Belum ada aktivitas')}
                copy={t('Saat seseorang merespons ceritamu, kamu akan melihatnya di sini.')}
              />
            )}
          </div>
        </PageContentLoading>
      </AppTabs>
    </>
  )
}