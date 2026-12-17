import {
  Bell,
  Bookmark,
  Compass,
  Home,
  MessageCircle,
  Plus,
  Settings2,
  UserRound,
  UsersRound,
} from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import type { AppModel } from '../../appModel'
import { useT } from '../../language'
import { ReaderButton } from '../ReaderControls'
import { Wordmark } from '../ui'

export function DesktopNav({ model }: { model: AppModel }) {
  const t = useT()
  const items = [
    { to: '/home', label: t('Beranda'), Icon: Home },
    { to: '/discover', label: t('Jelajahi'), Icon: Compass },
    { to: '/communities', label: t('Komunitas'), Icon: UsersRound },
    { to: '/activity', label: t('Aktivitas'), Icon: Bell, badge: model.unreadActivity },
    { to: '/messages', label: t('Pesan'), Icon: MessageCircle },
    { to: '/saved', label: t('Tersimpan'), Icon: Bookmark },
  ]

  return (
    <div className="desktop-nav-inner">
      <Link to="/home" className="nav-brand"><Wordmark /></Link>
      <nav className="nav-links" aria-label={t('Navigasi utama')}>
        {items.map(({ to, label, Icon, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/home'}
            className={({ isActive }) => 'nav-link ' + (isActive ? 'nav-link-active' : '')}
          >
            <Icon size={20} strokeWidth={1.8} />
            <span>{label}</span>
            {(badge || 0) > 0 && <em className="nav-badge">{(badge || 0) > 9 ? '9+' : badge}</em>}
          </NavLink>
        ))}
        <NavLink to="/profile" className={({ isActive }) => 'nav-link ' + (isActive ? 'nav-link-active' : '')}>
          <UserRound size={20} strokeWidth={1.8} />
          <span>{t('Profil')}</span>
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => 'nav-link ' + (isActive ? 'nav-link-active' : '')}>
          <Settings2 size={20} strokeWidth={1.8} />
          <span>{t('Pengaturan')}</span>
        </NavLink>
      </nav>
      <ReaderButton
        className="button button-primary nav-compose"
        variant="filled"
        tint="var(--brand-action)"
        icon={<Plus size={19} />}
        onClick={() => model.openComposer()}
      >
        {t('Tulis cerita')}
      </ReaderButton>
    </div>
  )
}