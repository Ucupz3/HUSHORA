import { MessageCircle, Sparkles, UsersRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { AppModel } from '../../appModel'
import { useT } from '../../language'
import { formatCount } from '../../lib/storage'
import type { Community } from '../../types'
import { communityIcons, resolveCommunityVisual } from '../../utils/communityVisuals'

export function CommunityCard({ community, model, compact = false }: {
  community: Community
  model: AppModel
  compact?: boolean
}) {
  const t = useT()
  const visual = resolveCommunityVisual(community)
  const CommunityIcon = communityIcons[visual.icon] || MessageCircle

  return (
    <article className={'community-card ' + (compact ? 'community-card-compact' : '')}>
      <Link
        to={'/communities/' + community.slug}
        className={'community-cover cover-color-' + visual.color + ' ' + visual.cover}
        aria-label={community.name}
      >
        <span className="cover-symbol"><CommunityIcon size={21} strokeWidth={1.8} /></span>
        <span className="cover-title">{community.name}</span>
      </Link>
      <div className="community-card-body">
        <div className="community-name-line">
          <Link to={'/communities/' + community.slug}><h3>{community.name}</h3></Link>
          <button
            className={'button button-small ' + (model.joinedIds.includes(community.id) ? 'button-following' : 'button-primary')}
            onClick={() => model.toggleCommunity(community.id)}
          >
            {model.joinedIds.includes(community.id) ? t('Diikuti') : t('Gabung')}
          </button>
        </div>
        <p>{community.description}</p>
        <div className="community-meta">
          <span><UsersRound size={13} />{formatCount(community.members)} {t('anggota')}</span>
          <span><Sparkles size={13} />{community.postsToday} {t('cerita hari ini')}</span>
        </div>
      </div>
    </article>
  )
}