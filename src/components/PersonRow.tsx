import { Link } from 'react-router-dom'
import type { AppModel } from '../appModel'
import { useT } from '../language'
import type { User } from '../types'
import { Avatar } from './ui'

export function PersonRow({ user, model }: { user: User; model: AppModel }) {
  const t = useT()
  return (
    <div className="person-result">
      <Link to={'/profile/' + user.username}><Avatar user={user} /></Link>
      <Link to={'/profile/' + user.username} className="person-result-copy">
        <strong>{user.name}</strong>
        <small>@{user.username}</small>
        <span>{user.bio}</span>
      </Link>
      <button
        className={'button button-small ' + (model.followedIds.includes(user.id) ? 'button-following' : 'button-outline')}
        onClick={() => model.toggleFollow(user.id)}
      >
        {model.followedIds.includes(user.id) ? t('Diikuti') : t('Ikuti')}
      </button>
    </div>
  )
}