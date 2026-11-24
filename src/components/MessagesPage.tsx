import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, PointerEvent as ReactPointerEvent } from 'react'
import { motion } from 'motion/react'
import { Menu } from 'glisse'
import type { MenuEntry } from 'glisse'
import { ArrowLeft, Ban, Bell, BellOff, Check, ChevronRight, FileText, ImagePlus, Mail, MessageSquareText, MoreHorizontal, PenLine, Pin, Plus, Search, Send, Trash2, UserRound, X } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { readChatAttachment, saveChatAttachment } from '../chatAttachments'
import { getTrack } from '../music'
import { useT, useTimeLabel } from '../language'
import type { ChatAttachment, ChatMessage, Conversation, Post, User } from '../types'
import { ChoiceBar } from './ReaderControls'
import { Avatar } from './ui'
import { SwipeDismissGrip } from './SwipeDismissGrip'

type Props = {
  conversations: Conversation[]
  usersById: Record<string, User>
  posts: Post[]
  currentUserId: string
  blockedIds: string[]
  selectedId: string
  openConversation: (id: string) => void
  closeConversation: () => void
  startConversation: (id: string) => void
  sendMessage: (id: string, text: string, attachment?: ChatAttachment) => void
  toggleConversationPinned: (id: string) => void
  toggleConversationMuted: (id: string) => void
  deleteConversation: (id: string) => void
  blockParticipant: (userId: string) => void
  markConversationUnread: (id: string) => void
  markConversationRead: (id: string) => void
  calm: boolean
}

export function MessagesPage(props: Props) {
  const {
    conversations, usersById, currentUserId, blockedIds, selectedId, openConversation,
    closeConversation, startConversation, calm, toggleConversationPinned, toggleConversationMuted,
    deleteConversation, blockParticipant, markConversationUnread, markConversationRead,
  } = props
  const t = useT()
  const timeLabel = useTimeLabel()
  const [inbox, setInbox] = useState('Inbox')
  const [search, setSearch] = useState('')
  const [newMessage, setNewMessage] = useState(false)
  const [contextConversationId, setContextConversationId] = useState('')
  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const longPressTriggered = useRef(false)
  const navigate = useNavigate()
  const available = conversations.filter(item => usersById[item.participantId] && !blockedIds.includes(item.participantId))
  const selected = available.find(item => item.id === selectedId)
  const query = search.trim().toLowerCase()
  const matches = available.filter(({ participantId, messages }) => {
    const user = usersById[participantId]
    return [user.name, user.username, ...messages.flatMap(message => [message.text, message.attachment?.name ?? ''])]
      .some(value => value.toLowerCase().includes(query))
  }).sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)))
  const people = Object.values(usersById).filter(user => user.id !== currentUserId && !blockedIds.includes(user.id))

  const menuFor = (conversation: Conversation): MenuEntry[] => {
    const user = usersById[conversation.participantId]
    return [
      { label: t('Lihat profil'), icon: <UserRound size={17} />, onSelect: () => navigate('/profile/' + user.username) },
      { label: conversation.unread ? t('Tandai sudah dibaca') : t('Tandai belum dibaca'), icon: <Mail size={17} />, onSelect: () => conversation.unread ? markConversationRead(conversation.id) : markConversationUnread(conversation.id) },
      { label: conversation.pinned ? t('Lepas sematan') : t('Sematkan percakapan'), icon: <Pin size={17} />, onSelect: () => toggleConversationPinned(conversation.id) },
      { label: conversation.muted ? t('Aktifkan notifikasi') : t('Heningkan notifikasi'), icon: conversation.muted ? <Bell size={17} /> : <BellOff size={17} />, onSelect: () => toggleConversationMuted(conversation.id) },
      'separator',
      { label: t('Blokir akun'), icon: <Ban size={17} />, destructive: true, onSelect: () => blockParticipant(conversation.participantId) },
      { label: t('Hapus percakapan'), icon: <Trash2 size={17} />, destructive: true, onSelect: () => deleteConversation(conversation.id) },
    ]
  }

  const beginLongPress = (event: ReactPointerEvent<HTMLButtonElement>, id: string) => {
    if (event.pointerType !== 'touch') return
    longPressTriggered.current = false
    if (longPressTimer.current) clearTimeout(longPressTimer.current)
    const startX = event.clientX
    const startY = event.clientY
    longPressTimer.current = setTimeout(() => {
      longPressTriggered.current = true
      setContextConversationId(id)
      if ('vibrate' in navigator) navigator.vibrate?.(12)
    }, 480)
    event.currentTarget.dataset.pressX = String(startX)
    event.currentTarget.dataset.pressY = String(startY)
  }

  const trackLongPress = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!longPressTimer.current) return
    const startX = Number(event.currentTarget.dataset.pressX || event.clientX)
    const startY = Number(event.currentTarget.dataset.pressY || event.clientY)
    if (Math.hypot(event.clientX - startX, event.clientY - startY) > 12) {
      clearTimeout(longPressTimer.current)
      longPressTimer.current = null
    }
  }

  const endLongPress = () => {
    if (longPressTimer.current) clearTimeout(longPressTimer.current)
    longPressTimer.current = null
  }

  return <div className={'messages-layout' + (selected ? ' messages-chat-open' : '')}>
    <aside className="conversation-list" aria-label={t('Kotak masuk')}>
      <div className="inbox-tools">
        <header className="messages-heading">
          <h1>{t('Pesan')}</h1>
          <button className="icon-button quiet" aria-label={t('Pesan baru')} title={t('Pesan baru')}
            onClick={() => setNewMessage(true)}><PenLine size={19} /></button>
        </header>
        <label className="message-search"><Search size={16} />
          <input type="search" aria-label={t('Cari pesan')} value={search} placeholder={t('Cari pesan')}
            onChange={event => setSearch(event.target.value)} />
        </label>
      </div>
      <div className="message-inbox-tabs">
        <ChoiceBar label={t('Kotak masuk')} choices={['Inbox', 'Request']} value={inbox} onChange={setInbox} />
      </div>
      <div className="conversation-scroll">
        {inbox === 'Request' ? <p className="inbox-empty">{t('Belum ada permintaan pesan.')}</p> :
          matches.length ? matches.map(conversation => {
            const user = usersById[conversation.participantId]
            const last = conversation.messages[conversation.messages.length - 1]
            const preview = last?.sharedPostId ? t('Membagikan cerita') : last?.text || last?.attachment?.name || t('Mulai percakapan')
            return <div key={conversation.id} className="conversation-row-wrap">
              <button className="conversation-row" aria-current={selectedId === conversation.id ? 'true' : undefined}
                onPointerDown={event => beginLongPress(event, conversation.id)} onPointerMove={trackLongPress}
                onPointerUp={endLongPress} onPointerCancel={endLongPress}
                onContextMenu={event => { event.preventDefault(); longPressTriggered.current = true; setContextConversationId(conversation.id) }}
                onClick={() => { if (longPressTriggered.current) { longPressTriggered.current = false; return }; openConversation(conversation.id) }}>
                <span className="online-avatar-wrap"><Avatar user={user} />{user.online && <i className="online-dot" />}</span>
                <span className="conversation-content">
                  <span className="conversation-name"><strong>{user.name}</strong><small>{last && timeLabel(last.createdAt)}</small></span>
                  <span className="conversation-preview">{last?.senderId === currentUserId && t('Kamu: ')}{preview}</span>
                </span>
                {conversation.pinned && <Pin className="conversation-pin" size={14} aria-label={t('Disematkan')} />}
                {conversation.unread > 0 && <i className="conversation-unread" />}
              </button>
              <Menu className="conversation-menu post-action-menu" aria-label={t('Opsi percakapan')} icon={<MoreHorizontal size={18} />} items={menuFor(conversation)} />
              {contextConversationId === conversation.id && <><button className="conversation-context-scrim" type="button" aria-label={t('Tutup menu')} onClick={() => setContextConversationId('')} /><div className="conversation-context-menu" role="menu" aria-label={t('Opsi percakapan')}>
                <div className="conversation-context-heading">{user.name}</div>
                {menuFor(conversation).map((item, index) => item === 'separator' ? <span key={'separator-' + index} className="conversation-context-separator" /> :
                  <button key={index} type="button" role="menuitem" className={item.destructive ? 'is-destructive' : ''} onClick={() => { setContextConversationId(''); item.onSelect?.() }}>
                    {item.icon}<span>{item.label}</span>
                  </button>)}
              </div></>}
            </div>
          }) : <p className="inbox-empty">{t('Belum ada percakapan yang cocok.')}</p>}
      </div>
    </aside>
    <section className="chat-panel" aria-label={t('Percakapan')}>
      {selected ? <Chat key={selected.id} {...props} conversation={selected} participant={usersById[selected.participantId]} conversationMenu={menuFor(selected)} /> :
        <div className="chat-empty">
          <span className="chat-empty-icon"><MessageSquareText size={24} /></span>
          <h2>{t('Obrolan terasa lebih baik, pelan-pelan.')}</h2>
          <p>{t('Pilih percakapan untuk melanjutkan, atau mulai menyapa seseorang.')}</p>
          <button className="button button-primary" onClick={() => setNewMessage(true)}><PenLine size={17} />{t('Pesan baru')}</button>
        </div>}
    </section>
    {newMessage && <NewMessageDialog people={people} calm={calm} onClose={() => setNewMessage(false)}
      onSelect={id => { startConversation(id); setSearch(''); setInbox('Inbox') }} />}
  </div>
}

function NewMessageDialog({ people, onClose, onSelect, calm }: {
  people: User[]; onClose: () => void; onSelect: (id: string) => void; calm: boolean
}) {
  const t = useT()
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [recipient, setRecipient] = useState('')
  const matches = people.filter(user => (user.name + ' @' + user.username).toLowerCase().includes(query.trim().toLowerCase()))
  useEffect(() => { if (dialog.current && !dialog.current.open) dialog.current.showModal() }, [])
  return <dialog className="send-story-dialog new-message-dialog" ref={dialog} aria-labelledby="new-message-title"
    onClose={onClose} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close() }}>
    <motion.form className="send-story-inner" initial={calm ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }} onSubmit={event => {
        event.preventDefault()
        if (!recipient) return
        dialog.current?.close()
        onSelect(recipient)
      }}>
      <SwipeDismissGrip label={t('Tarik ke bawah untuk menutup')} onDismiss={() => dialog.current?.close()} />
      <header className="send-story-header">
        <h2 id="new-message-title">{t('Pesan baru')}</h2>
        <button type="button" className="icon-button quiet" aria-label={t('Tutup')}
          onClick={() => dialog.current?.close()}><X size={20} /></button>
      </header>
      <label className="send-story-search"><Search size={18} />
        <input autoFocus type="search" value={query} placeholder={t('Cari nama atau nama pengguna')} aria-label={t('Cari nama atau nama pengguna')}
          onChange={event => setQuery(event.target.value)} />
      </label>
      <div className="new-message-people">
        {matches.length ? matches.map(user => <button key={user.id} type="button" className="new-message-person"
          aria-pressed={user.id === recipient} onClick={() => setRecipient(user.id)}>
          <Avatar user={user} /><span><strong>{user.name}</strong><small>@{user.username}</small></span>
          {recipient === user.id && <Check size={18} />}
        </button>) : <p className="inbox-empty">{t('Tidak ada pengguna yang cocok.')}</p>}
      </div>
      <footer className="send-story-actions">
        <button type="submit" className="button button-primary" disabled={!recipient}>{t('Mulai percakapan')}<ChevronRight size={17} /></button>
      </footer>
    </motion.form>
  </dialog>
}

function Chat({ conversation, participant, posts, currentUserId, closeConversation, sendMessage, conversationMenu }: Props & {
  conversation: Conversation; participant: User; conversationMenu: MenuEntry[]
}) {
  const t = useT()
  const timeLabel = useTimeLabel()
  const navigate = useNavigate()
  const messageLog = useRef<HTMLDivElement>(null)
  const imagePicker = useRef<HTMLInputElement>(null)
  const documentPicker = useRef<HTMLInputElement>(null)
  const [text, setText] = useState('')
  const [attachment, setAttachment] = useState<{ file: File; kind: ChatAttachment['kind'] }>()
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const profile = '/profile/' + participant.username
  const scrollToLatest = () => {
    const log = messageLog.current
    if (log && log.scrollHeight - log.scrollTop - log.clientHeight < 300) log.scrollTop = log.scrollHeight
  }
  useEffect(() => {
    const log = messageLog.current
    if (log) log.scrollTop = log.scrollHeight
  }, [conversation.messages.length])

  function pickFile(event: ChangeEvent<HTMLInputElement>, kind: ChatAttachment['kind']) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    if (file.size > 5 * 1024 * 1024) { setError(t('Ukuran lampiran maksimal 5 MB.')); return }
    const supported = kind === 'image' ? /\.(jpe?g|png|gif|webp|avif)$/i : /\.(pdf|txt)$/i
    if (!supported.test(file.name)) { setError(t('Format lampiran belum didukung.')); return }
    setError('')
    setAttachment({ file, kind })
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (sending || (!text.trim() && !attachment)) return
    setSending(true)
    setError('')
    try {
      const saved = attachment ? await saveChatAttachment(attachment.file, attachment.kind) : undefined
      sendMessage(conversation.id, text, saved)
      setText('')
      setAttachment(undefined)
    } catch {
      setError(t('Lampiran gagal disimpan. Silakan coba lagi.'))
    } finally {
      setSending(false)
    }
  }

  return <>
    <header className="chat-header">
      <button className="chat-back icon-button quiet" aria-label={t('Kembali ke pesan')} onClick={closeConversation}><ArrowLeft size={19} /></button>
      <Avatar user={participant} size="sm" />
      <div><strong>{participant.name}</strong><small>{participant.online ? t('Sedang aktif') : '@' + participant.username}</small></div>
      <Menu className="chat-more post-action-menu" aria-label={t('Opsi percakapan')} icon={<MoreHorizontal size={19} />}
        items={conversationMenu} />
    </header>
    <div className="chat-messages" ref={messageLog} role="log" aria-label={t('Riwayat pesan')}>
      <div className="chat-person"><Avatar user={participant} size="lg" /><strong>{participant.name}</strong>
        <span>@{participant.username}</span><p>{participant.bio}</p><Link to={profile}>{t('Lihat profil')}</Link>
      </div>
      <div className="chat-date-divider"><span>{t(conversation.messages.length ? 'Percakapan terbaru' : 'Awal percakapan')}</span></div>
      {conversation.messages.map(message => {
        const shared = message.sharedPostId && posts.find(post => post.id === message.sharedPostId)
        return <ChatBubble key={message.id} message={message} shared={shared || undefined}
          outgoing={message.senderId === currentUserId} time={timeLabel(message.createdAt)} onMediaLoad={scrollToLatest} />
      })}
    </div>
    <form className="chat-compose-area" onSubmit={submit}>
      {error && <p className="chat-error" role="alert">{error}</p>}
      {attachment && <div className="chat-pending"><FileText size={17} /><span>{attachment.file.name}</span>
        <button className="icon-button quiet" type="button" disabled={sending} aria-label={t('Hapus lampiran')}
          onClick={() => { setAttachment(undefined); setError('') }}><X size={17} /></button></div>}
      <div className="chat-composer">
        <Menu className="chat-attachment-menu post-action-menu" aria-label={t('Tambahkan lampiran')} icon={<Plus size={21} />} align="start"
          items={[
            { label: t('Foto'), icon: <ImagePlus size={18} />, disabled: sending, onSelect: () => imagePicker.current?.click() },
            { label: t('Dokumen'), icon: <FileText size={18} />, disabled: sending, onSelect: () => documentPicker.current?.click() },
          ]} />
        <input hidden type="file" ref={imagePicker} accept=".jpg,.jpeg,.png,.gif,.webp,.avif" onChange={event => pickFile(event, 'image')} />
        <input hidden type="file" ref={documentPicker} accept=".pdf,.txt,application/pdf,text/plain" onChange={event => pickFile(event, 'document')} />
        <input value={text} onChange={event => setText(event.target.value)} readOnly={sending}
          aria-label={t('Tulis pesan')} placeholder={t('Kirim pesan ke ') + participant.name.split(' ')[0]} />
        <button type="submit" className="send-button" disabled={sending || (!text.trim() && !attachment)} aria-label={t('Kirim')}><Send size={17} /></button>
      </div>
    </form>
  </>
}

function ChatBubble({ message, shared, outgoing, time, onMediaLoad }: {
  message: ChatMessage; shared?: Post; outgoing: boolean; time: string; onMediaLoad: () => void
}) {
  const t = useT()
  return <div className={'chat-bubble-wrap' + (outgoing ? ' chat-outgoing' : '')}>
    {shared ? <Link className="chat-bubble chat-shared-story" to={'/post/' + shared.id}>
      <span><FileText size={16} />{t('Cerita Unsaid')}</span>
      <strong>{shared.content || shared.poll?.question || getTrack(shared.musicId)?.title || t('Cerita dengan lampiran')}</strong>
      <small>{t('Buka percakapan')} <ChevronRight size={15} /></small>
    </Link> : <div className="chat-bubble">
      {message.attachment && <AttachmentView attachment={message.attachment} onMediaLoad={onMediaLoad} />}
      {message.sharedPostId ? t('Cerita sudah tidak tersedia.') : message.text}
    </div>}
    <time>{time}</time>
  </div>
}

function AttachmentView({ attachment, onMediaLoad }: { attachment: ChatAttachment; onMediaLoad: () => void }) {
  const t = useT()
  const [url, setUrl] = useState('')
  const [missing, setMissing] = useState(false)
  useEffect(() => {
    let active = true
    let objectUrl: string | undefined
    readChatAttachment(attachment.id).then(blob => {
      if (!active) return
      if (!blob) { setMissing(true); return }
      objectUrl = URL.createObjectURL(blob)
      setUrl(objectUrl)
    }).catch(() => { if (active) setMissing(true) })
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl) }
  }, [attachment.id])

  if (!url) return <span className="chat-file">{missing ? t('Lampiran tidak tersedia.') : attachment.name}</span>
  return <a className="chat-file" href={url} download={attachment.name}>
    {attachment.kind === 'image' ? <img src={url} alt={attachment.name} onLoad={onMediaLoad} /> :
      <><FileText size={17} /><span>{attachment.name}</span></>}
  </a>
}
