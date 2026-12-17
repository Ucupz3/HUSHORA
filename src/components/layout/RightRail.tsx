import { ChevronRight, MessageCircle, Search } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import type { AppModel } from '../../appModel'
import { suggestedUserIds, trendingTopics } from '../../data'
import { useT } from '../../language'
import { formatCount } from '../../lib/storage'
import type { Community, User } from '../../types'
import { communityIcons, resolveCommunityVisual } from '../../utils/communityVisuals'
import { Avatar, SectionLabel } from '../ui'

export function RightRail({ model }: { model: AppModel }) {
  const t = useT()
  const navigate = useNavigate()
  const suggestions = suggestedUserIds.map(id => model.usersById[id]).filter(Boolean)

  return (
    <div className="right-rail-inner">
      <label className="search-pill">
        <Search size={18} />
        <input
          value={model.searchQuery}
          onChange={event => model.setSearchQuery(event.target.value)}
          onFocus={() => navigate('/discover')}
          placeholder={t('Cari cerita, topik, orang')}
        />
        <kbd>⌘ K</kbd>
      </label>

      <section className="rail-box rail-trending">
        <SectionLabel action={<button className="quiet-link" onClick={() => navigate('/discover')}>{t('Lihat semua')}</button>}>
          {t('Sedang ramai')}
        </SectionLabel>
        {trendingTopics.slice(0, 5).map((item, index) => (
          <button
            key={item.tag}
            className="trend-row"
            onClick={() => { model.setSearchQuery(item.tag); navigate('/discover') }}
          >
            <span className="trend-rank">0{index + 1}</span>
            <span className="trend-content">
              <strong>#{item.tag}</strong>
              <small>{item.posts} {t('obrolan')}</small>
            </span>
            <ChevronRight size={15} />
          </button>
        ))}
      </section>

      <section className="rail-box">
        <SectionLabel action={<button className="quiet-link" onClick={() => navigate('/profile')}>{t('Lihat semua')}</button>}>
          {t('Mungkin kamu kenal')}
        </SectionLabel>
        {suggestions.slice(0, 3).map((user: User) => (
          <div className="suggest-row" key={user.id}>
            <Link to={'/profile/' + user.username}><Avatar user={user} size="sm" /></Link>
            <Link className="suggest-text" to={'/profile/' + user.username}>
              <strong>{user.name}</strong>
              <small>@{user.username}</small>
            </Link>
            <button
              className={'button button-small ' + (model.followedIds.includes(user.id) ? 'button-following' : 'button-outline')}
              onClick={() => model.toggleFollow(user.id)}
            >
              {model.followedIds.includes(user.id) ? t('Diikuti') : t('Ikuti')}
            </button>
          </div>
        ))}
      </section>

      <section className="rail-box rail-communities">
        <SectionLabel action={<button className="quiet-link" onClick={() => navigate('/communities')}>{t('Jelajahi')}</button>}>
          {t('Ruang untukmu')}
        </SectionLabel>
        {model.communities.slice(0, 3).map((community: Community) => {
          const visual = resolveCommunityVisual(community)
          const Icon = communityIcons[visual.icon] || MessageCircle
          return (
            <Link key={community.id} to={'/communities/' + community.slug} className="rail-community">
              <span className={'community-stamp cover-color-' + visual.color}><Icon size={16} /></span>
              <span>
                <strong>{community.name}</strong>
                <small>{formatCount(community.members)} {t('anggota')}</small>
              </span>
            </Link>
          )
        })}
      </section>

      <footer className="rail-footer">
        <span>{t('tentang')}</span>
        <span>{t('pedoman komunitas')}</span>
        <span>{t('privasi')}</span>
        <span>© 2026 LangitKode.id Studio</span>
      </footer>
    </div>
  )
}