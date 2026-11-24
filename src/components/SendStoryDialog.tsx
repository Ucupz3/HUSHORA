import { getTrack } from '../music'
import { useT } from '../language'
import { useEffect, useRef, useState } from 'react'
import { Check, Link2, Search, Send, X } from 'lucide-react'
import type { Post, User } from '../types'
import { Avatar } from './ui'
import { SwipeDismissGrip } from './SwipeDismissGrip'

type Props = {
  post: Post
  recipients: User[]
  onSend: (userId: string) => void
  onClose: () => void
  onCopied: () => void
}

export function SendStoryDialog({ post, recipients, onSend, onClose, onCopied }: Props) {
  const t = useT()
  const dialog = useRef<HTMLDialogElement>(null)
  const linkInput = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState('')
  const [manualCopy, setManualCopy] = useState(false)
  const link = new URL('/post/' + encodeURIComponent(post.id), window.location.origin).href
  const search = query.trim().toLowerCase()
  const people = recipients.filter(user => (user.name + ' @' + user.username).toLowerCase().includes(search))
  const selectedUser = recipients.find(user => user.id === selected)

  useEffect(() => {
    if (dialog.current && !dialog.current.open) dialog.current.showModal()
  }, [])
  useEffect(() => {
    if (!manualCopy) return
    linkInput.current?.focus()
    linkInput.current?.select()
  }, [manualCopy])

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link)
      dialog.current?.close()
      onCopied()
    } catch {
      setManualCopy(true)
      linkInput.current?.select()
    }
  }

  return <dialog ref={dialog} className="send-story-dialog" aria-labelledby="send-story-title"
    onClose={onClose} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
    <div className="send-story-inner">
      <SwipeDismissGrip label={t('Tarik ke bawah untuk menutup')} onDismiss={() => dialog.current?.close()} />
      <header className="send-story-header">
        <div><h2 id="send-story-title">{t('Kirim cerita')}</h2><p>{post.content || post.poll?.question || getTrack(post.musicId)?.title || t('Cerita dengan lampiran')}</p></div>
        <button type="button" className="icon-button quiet" aria-label={t('Tutup Kirim cerita')}
          onClick={() => dialog.current?.close()}><X size={20} /></button>
      </header>
      <label className="send-story-search">
        <Search size={19} aria-hidden="true" />
        <input type="search" aria-label={t('Cari teman')} placeholder={t('Cari teman')} value={query}
          onChange={event => setQuery(event.target.value)} />
      </label>
      {people.length ? <div className="send-story-recipients" aria-label={t('Teman')}>
        {people.map(user => <button key={user.id} type="button" className="send-story-person"
          aria-label={user.name + ' @' + user.username} aria-pressed={user.id === selected}
          onClick={() => setSelected(user.id === selected ? '' : user.id)}>
          <span className="send-story-avatar"><Avatar user={user} />
            {selected === user.id && <span className="send-story-check"><Check size={12} /></span>}
          </span>
          <strong>{user.name}</strong><small>@{user.username}</small>
        </button>)}
      </div> : <p className="send-story-empty">{search ? t('Tidak ada teman yang cocok.') : t('Ikuti akun atau mulai percakapan untuk mengirim cerita.')}</p>}
      {manualCopy && <label className="send-story-manual">{t('Salin tautan yang dipilih')}
        <input ref={linkInput} readOnly value={link} onFocus={event => event.currentTarget.select()} />
      </label>}
      <footer className="send-story-actions">
        <button type="button" className="button button-outline" onClick={copyLink}><Link2 size={17} />{t('Salin tautan')}</button>
        <button type="button" className="button button-primary" disabled={!selectedUser}
          aria-label={selectedUser ? t('Kirim ke ') + selectedUser.name : t('Kirim')}
          onClick={() => { if (selectedUser) { dialog.current?.close(); onSend(selectedUser.id) } }}>
          <Send size={17} />{t('Kirim')}
        </button>
      </footer>
    </div>
  </dialog>
}
