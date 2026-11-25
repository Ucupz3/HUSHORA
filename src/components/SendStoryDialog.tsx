import { getTrack } from '../music'
import { useT } from '../language'
import { useEffect, useRef, useState } from 'react'
import { Check, Link2, Maximize2, Minimize2, Search, Send, X } from 'lucide-react'
import type { Post, User } from '../types'
import { Avatar } from './ui'
import { SwipeDismissGrip } from './SwipeDismissGrip'

type Props = {
  post: Post
  recipients: User[]
  onSend: (userIds: string[]) => void
  onClose: () => void
  onCopied: () => void
}

export function SendStoryDialog({ post, recipients, onSend, onClose, onCopied }: Props) {
  const t = useT()
  const dialog = useRef<HTMLDialogElement>(null)
  const linkInput = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [expanded, setExpanded] = useState(false)
  const [manualCopy, setManualCopy] = useState(false)
  const link = new URL('/post/' + encodeURIComponent(post.id), window.location.origin).href
  const search = query.trim().toLowerCase()
  const people = recipients.filter(user => (user.name + ' @' + user.username).toLowerCase().includes(search))
  const selectedRecipients = recipients.filter(user => selected.includes(user.id))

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

  return <dialog ref={dialog} className={'send-story-dialog' + (expanded ? ' is-expanded' : '')} aria-labelledby="send-story-title"
    onClose={onClose} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
    <div className="send-story-inner">
      <SwipeDismissGrip label={t('Tarik ke bawah untuk menutup')} onDismiss={() => dialog.current?.close()} />
      <header className="send-story-header">
        <div><h2 id="send-story-title">{t('Kirim cerita')}</h2><p>{post.content || post.poll?.question || getTrack(post.musicId)?.title || t('Cerita dengan lampiran')}</p></div>
        <div className="send-story-header-actions">
          <button type="button" className="icon-button quiet sheet-expand-button" aria-label={expanded ? t('Kecilkan tampilan') : t('Perbesar tampilan')}
            aria-pressed={expanded} title={expanded ? t('Kecilkan tampilan') : t('Perbesar tampilan')} onClick={() => setExpanded(value => !value)}>
            {expanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
          <button type="button" className="icon-button quiet" aria-label={t('Tutup Kirim cerita')}
            onClick={() => dialog.current?.close()}><X size={20} /></button>
        </div>
      </header>
      <label className="send-story-search">
        <Search size={19} aria-hidden="true" />
        <input type="search" aria-label={t('Cari teman')} placeholder={t('Cari teman')} value={query}
          onChange={event => setQuery(event.target.value)} />
      </label>
      {people.length ? <div className="send-story-recipients" aria-label={t('Teman')}>
        {people.map(user => <button key={user.id} type="button" className="send-story-person"
          aria-label={user.name + ' @' + user.username} aria-pressed={selected.includes(user.id)}
          onClick={() => setSelected(current => current.includes(user.id) ? current.filter(id => id !== user.id) : [...current, user.id])}>
          <span className="send-story-avatar"><Avatar user={user} />
            {selected.includes(user.id) && <span className="send-story-check"><Check size={12} /></span>}
          </span>
          <strong>{user.name}</strong><small>@{user.username}</small>
        </button>)}
      </div> : <p className="send-story-empty">{search ? t('Tidak ada teman yang cocok.') : t('Ikuti akun atau mulai percakapan untuk mengirim cerita.')}</p>}
      {manualCopy && <label className="send-story-manual">{t('Salin tautan yang dipilih')}
        <input ref={linkInput} readOnly value={link} onFocus={event => event.currentTarget.select()} />
      </label>}
      <footer className="send-story-actions">
        <button type="button" className="button button-outline" onClick={copyLink}><Link2 size={17} />{t('Salin tautan')}</button>
        <button type="button" className="button button-primary" disabled={!selectedRecipients.length}
          aria-label={t('Kirim')}
          onClick={() => { if (selectedRecipients.length) { dialog.current?.close(); onSend(selectedRecipients.map(user => user.id)) } }}>
          <Send size={17} />{t('Kirim')}
        </button>
      </footer>
    </div>
  </dialog>
}
