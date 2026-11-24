import { useT, useTimeLabel } from '../language'
import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { CornerDownRight, Heart, MessageCircle, Send, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Post, Reply, User } from '../types'
import { Avatar } from './ui'

type ReplyFormProps = {
  post: Post
  currentUser: User
  usersById: Record<string, User>
  onSubmit: (text: string, parentId?: string) => void
}

export function ThreadReplies({ post, currentUser, usersById, onSubmit }: ReplyFormProps) {
  const t = useT()
  const [text, setText] = useState('')
  const [target, setTarget] = useState<Reply>()
  const input = useRef<HTMLTextAreaElement>(null)
  const replyIds = new Set(post.replies.map(reply => reply.id))
  const byParent = new Map<string, Reply[]>()

  for (const reply of post.replies) {
    const key = reply.parentId && replyIds.has(reply.parentId) ? reply.parentId : ''
    const siblings = byParent.get(key) ?? []
    siblings.push(reply)
    byParent.set(key, siblings)
  }

  function submit(event: FormEvent) {
    event.preventDefault()
    const content = text.trim()
    if (!content) return
    onSubmit(content, target?.id)
    setTarget(undefined)
    setText('')
  }

  function chooseTarget(reply: Reply) {
    setTarget(reply)
    input.current?.focus()
  }

  const recipient = target ? usersById[target.userId]?.username : usersById[post.userId]?.username
  const placeholder = !target && post.anonymous ? t('Balas cerita anonim…') : recipient ? t('Balas @') + recipient + '…' : t('Tulis balasan…')
  const roots = byParent.get('') ?? []

  return <>
    <form className="thread-compose" onSubmit={submit}>
      {target && <div className="thread-compose-target"><CornerDownRight size={15} />
        <span>{t('Membalas @')}{recipient ?? t('pengguna')}</span>
        <button type="button" className="icon-button quiet" aria-label={t('Batal membalas komentar')}
          onClick={() => { setTarget(undefined); input.current?.focus() }}><X size={16} /></button>
      </div>}
      <div className="thread-compose-field">
        <Avatar user={currentUser} size="sm" />
        <label className="sr-only" htmlFor="reply-box">{t('Tulis balasan')}</label>
        <textarea ref={input} id="reply-box" value={text} onChange={event => setText(event.target.value)}
          placeholder={placeholder} rows={1} maxLength={1000} />
        <button className="thread-send" type="submit" aria-label={t('Kirim balasan')} disabled={!text.trim()}>
          <Send size={18} />
        </button>
      </div>
    </form>
    <section className="thread-replies" aria-label={t('Balasan')}>
      {roots.length ? roots.map(reply => <ReplyBranch key={reply.id} reply={reply} depth={0}
        currentUser={currentUser} usersById={usersById} byParent={byParent} onReply={chooseTarget} />) :
        <p className="thread-empty">{t('Belum ada balasan.')}</p>}
    </section>
  </>
}

type BranchProps = {
  reply: Reply
  depth: number
  currentUser: User
  usersById: Record<string, User>
  byParent: Map<string, Reply[]>
  onReply: (reply: Reply) => void
}

function ReplyBranch({ reply, depth, currentUser, usersById, byParent, onReply }: BranchProps) {
  const t = useT()
  const timeLabel = useTimeLabel()
  const [liked, setLiked] = useState(false)
  const user = usersById[reply.userId] ?? currentUser
  const children = byParent.get(reply.id) ?? []
  return <div className="reply-branch" data-deep={depth > 1}>
    <article className="thread-reply" aria-label={t('Balasan dari ') + user.name}>
      <Link to={'/profile/' + user.username} aria-label={t('Buka profil ') + user.name}><Avatar user={user} size="sm" /></Link>
      <div>
        <div className="thread-reply-byline">
          <Link to={'/profile/' + user.username}>{user.name}</Link><time>{timeLabel(reply.createdAt)}</time>
        </div>
        <p>{reply.content}</p>
        <div className="thread-reply-actions">
          <button type="button" aria-pressed={liked} aria-label={liked ? t('Batal suka balasan') : t('Suka balasan')}
            onClick={() => setLiked(current => !current)}><Heart size={17} fill={liked ? 'currentColor' : 'none'} />{reply.likes + Number(liked)}</button>
          <button type="button" aria-label={t('Balas komentar ') + user.name} onClick={() => onReply(reply)}>
            <MessageCircle size={17} />{children.length || t('Balas')}
          </button>
        </div>
      </div>
    </article>
    {children.length > 0 && <div className="reply-children">
      {children.map(child => <ReplyBranch key={child.id} reply={child} depth={depth + 1}
        currentUser={currentUser} usersById={usersById} byParent={byParent} onReply={onReply} />)}
    </div>}
  </div>
}
