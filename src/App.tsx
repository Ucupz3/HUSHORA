import { AnimatePresence, motion, MotionConfig, useScroll, useTransform } from 'motion/react'
import { ChoiceBar, LanguageDropdown, EffectsContext, ReaderButton, ReaderDock, useMediaQuery } from './components/ReaderControls'
import { AppTabs } from './components/AppTabs'
import { ApiPageLoader, BrandSpinner, FeedLoadStage, PageContentLoading, PageSkeleton } from './components/Loading'
import { MusicPicker, PostMusic } from './components/PostMusic'
import { getTrack } from './music'
import { WelcomePage } from './components/WelcomePage'
import { SendStoryDialog } from './components/SendStoryDialog'
import { SwipeDismissGrip } from './components/SwipeDismissGrip'
import { ThreadReplies } from './components/ThreadReplies'
import { Menu as GlisseMenu, SegmentedControl, Slider } from 'glisse'
import { primaryColors } from './appearance'
import { orbitIconSvg } from './brand'
import { LanguageContext, useT, useTimeLabel } from './language'
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useNavigationType, useParams } from 'react-router-dom'
import {
  ArrowDownUp, ArrowLeft, Ban, Bell, Bookmark, Check, ChevronDown, ChevronRight, Compass, Hash, Home,
  ImagePlus, MessageCircle, MessageSquareText, MoreHorizontal, Plus, Search, Send, Settings2,
  ShieldCheck, Sparkles, UsersRound, X, PenLine, CircleHelp, Heart, CalendarDays,
  PanelLeftClose, UserRound, Clock3, Eye, EyeOff, Trash2, FileText, LogOut, CircleCheck, Music2,
  BarChart3, Smile, Link2, BookmarkPlus, Inbox, CheckCheck, AtSign, Ellipsis,
  Briefcase, GraduationCap, Clapperboard, Coffee, Cpu, Wallet, MapPin,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ActivityItem, ChatAttachment, ChatMessage, Community, Conversation, Draft, Post, Reply, User } from './types'
import { addDemoConversationHistory, addDemoThread, communities, currentUserId, seedActivity, seedConversations, seedPosts, suggestedUserIds, trendingTopics, users } from './data'
import { addFeaturedDemoPosts } from './demoStories'
import PostCard from './components/PostCard'
import { Avatar, EmptyState, SectionLabel, Toast, Wordmark } from './components/ui'

const HomePage = lazy(() => import('./components/HomePage'))
const MessagesPage = lazy(() => import('./components/MessagesPage').then(module => ({ default: module.MessagesPage })))

type ProfileEdit = { name: string; username: string; bio: string }
type SavedCollections = Record<string, string[]>

const communityIconChoices: { id: string; label: string; Icon: LucideIcon }[] = [
  { id: 'message', label: 'Percakapan', Icon: MessageCircle },
  { id: 'briefcase', label: 'Karier', Icon: Briefcase },
  { id: 'graduation', label: 'Kampus', Icon: GraduationCap },
  { id: 'film', label: 'Film', Icon: Clapperboard },
  { id: 'heart', label: 'Relasi', Icon: Heart },
  { id: 'coffee', label: 'Kopi', Icon: Coffee },
  { id: 'cpu', label: 'Teknologi', Icon: Cpu },
  { id: 'wallet', label: 'Keuangan', Icon: Wallet },
  { id: 'music', label: 'Musik', Icon: Music2 },
  { id: 'map', label: 'Perjalanan', Icon: MapPin },
]
const communityColorChoices = [
  { id: 'coral', label: 'Terakota', color: '#c46f5f' },
  { id: 'blue', label: 'Samudra', color: '#527b9b' },
  { id: 'green', label: 'Hutan', color: '#4f826d' },
  { id: 'purple', label: 'Lavender', color: '#8069a3' },
  { id: 'rose', label: 'Mawar', color: '#b35f7e' },
  { id: 'coffee', label: 'Kopi', color: '#8b674b' },
  { id: 'sand', label: 'Pasir', color: '#a08c65' },
  { id: 'sky', label: 'Langit', color: '#4c8b9b' },
]
const communityMotifChoices = [
  { id: 'motif-orbit', label: 'Orbit' }, { id: 'motif-waves', label: 'Gelombang' },
  { id: 'motif-grid', label: 'Grid' }, { id: 'motif-frame', label: 'Bidang' },
  { id: 'motif-sun', label: 'Cahaya' },
]
const communityIcons = Object.fromEntries(communityIconChoices.map(choice => [choice.id, choice.Icon])) as Record<string, LucideIcon>

function readStore<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem('unsaid:' + key)
    return saved ? JSON.parse(saved) as T : fallback
  } catch {
    return fallback
  }
}

function writeStore(key: string, value: unknown) {
  try {
    localStorage.setItem('unsaid:' + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

function App() {
  const [language, setLanguage] = useState<'id' | 'en'>(() => readStore<string>('language', 'id') === 'en' ? 'en' : 'id')
  useLayoutEffect(() => {
    document.documentElement.lang = language
    writeStore('language', language)
  }, [language])
  return <LanguageContext.Provider value={{ language, setLanguage }}>
    <BrowserRouter><AppFrame /></BrowserRouter>
  </LanguageContext.Provider>
}

function AppFrame() {
  const t = useT()
  const location = useLocation()
  const navigate = useNavigate()
  const navigationType = useNavigationType()
  useLayoutEffect(() => {
    if (navigationType !== 'POP') window.scrollTo(0, 0)
  }, [location.pathname, navigationType])
  const theme = 'dark'
  const [primaryColor, setPrimaryColor] = useState<string>(() => readStore('primary-color', primaryColors[0].id))
  const systemMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const calm = systemMotion
  const [readingSize, setReadingSize] = useState<string>(() => readStore('reading-size', 'Standar'))
  const [readingCustomSize, setReadingCustomSize] = useState<number>(() => {
    const saved = Number(readStore('reading-custom-size', 18))
    return Number.isFinite(saved) ? Math.max(14, Math.min(28, saved)) : 18
  })
  useEffect(() => {
    const presetSize = ({ Besar: '1.1875rem', Ekstra: '1.3125rem' } as Record<string,string>)[readingSize]
    document.documentElement.style.setProperty('--story-size', readingSize === 'Custom' ? readingCustomSize + 'px' : presetSize || '1.0625rem')
    writeStore('reading-size', readingSize)
    writeStore('reading-custom-size', readingCustomSize)
  }, [readingSize, readingCustomSize])
  useLayoutEffect(() => {
    const palette = primaryColors.find(color => color.id === primaryColor) ?? primaryColors[0]
    const root = document.documentElement
    root.style.setProperty('--primary-solid', palette.solid)
    root.style.setProperty('--primary-on-dark', palette.dark)
    writeStore('primary-color', palette.id)
  }, [primaryColor])
  const [posts, setPosts] = useState<Post[]>(() => {
    const saved = addDemoThread(readStore('posts', seedPosts))
    // Merge the shared sample stories even for older device-local feeds.
    // Keep the shared mock feed canonical across browsers; only user-created posts remain local.
    return addFeaturedDemoPosts(saved, seedPosts, currentUserId)
  })
  const [followedIds, setFollowedIds] = useState<string[]>(() => readStore('following', ['u-1', 'u-2', 'u-3', 'u-5', 'u-9', 'u-12']))
  const [mutedIds, setMutedIds] = useState<string[]>(() => readStore('muted', []))
  const [blockedIds, setBlockedIds] = useState<string[]>(() => readStore('blocked', []))
  const [joinedIds, setJoinedIds] = useState<string[]>(() => readStore('joined', ['c-cerita', 'c-kuliah', 'c-relasi']))
  const [customCommunities, setCustomCommunities] = useState<Community[]>(() => readStore('custom-communities', []))
  const [createCommunityOpen, setCreateCommunityOpen] = useState(false)
  const [activity, setActivity] = useState<ActivityItem[]>(() => readStore('activity', seedActivity))
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const saved = readStore('conversations', seedConversations)
    return readStore('demo-chat-v1', false) ? saved : addDemoConversationHistory(saved)
  })
  const [drafts, setDrafts] = useState<Draft[]>(() => readStore('drafts', []))
  const [collections, setCollections] = useState<string[]>(() => readStore('collections', ['Favorit', 'Baca nanti', 'Obrolan penting']))
  const [savedCollections, setSavedCollections] = useState<SavedCollections>(() => readStore('saved-collections', {}))
  const [profileEdit, setProfileEdit] = useState<ProfileEdit>(() => {
    const saved = readStore<Partial<ProfileEdit>>('profile', {})
    return { name: saved.name ?? users[0].name, username: saved.username ?? users[0].username, bio: saved.bio ?? users[0].bio }
  })
  const [toast, setToast] = useState('')
  const [sharedStoryId, setSharedStoryId] = useState('')
  const [composeOpen, setComposeOpen] = useState(false)
  const [composeText, setComposeText] = useState('')
  const [composeTrackId, setComposeTrackId] = useState('')
  const [composeTopic, setComposeTopic] = useState('')
  const [composeCommunityId, setComposeCommunityId] = useState('')
  const [editingPostId, setEditingPostId] = useState('')
  const [composeAnonymous, setComposeAnonymous] = useState(false)
  const [composePoll, setComposePoll] = useState(false)
  const [pollQuestion, setPollQuestion] = useState('')
  const [pollOptions, setPollOptions] = useState(['', ''])
  const [composeMedia, setComposeMedia] = useState('')
  const [feedTab, setFeedTab] = useState('Untukmu')
  const [searchQuery, setSearchQuery] = useState('')
  const [communityQuery, setCommunityQuery] = useState('')
  const [selectedConversationId, setSelectedConversationId] = useState('')
  const [profileTab, setProfileTab] = useState('Postingan')
  const [selectedCollection, setSelectedCollection] = useState('Favorit')
  const [profileModalOpen, setProfileModalOpen] = useState(false)
  const [newCollection, setNewCollection] = useState('')
  const [isOnline, setIsOnline] = useState(() => navigator.onLine)
  const [installPrompt, setInstallPrompt] = useState<any>(null)

  const usersById = useMemo(() => {
    const mapped = Object.fromEntries(users.map((user) => [user.id, user])) as Record<string, User>
    mapped[currentUserId] = { ...mapped[currentUserId], ...profileEdit }
    return mapped
  }, [profileEdit])
  const allCommunities = useMemo(() => [...communities, ...customCommunities], [customCommunities])

  useEffect(() => {
    const path = location.pathname
    let pageTitle = t('Unsaid beranda')
    if (path === '/home') pageTitle = t('Beranda')
    else if (path === '/discover') pageTitle = t('Jelajahi')
    else if (path === '/communities') pageTitle = t('Komunitas')
    else if (path.startsWith('/communities/')) {
      const slug = decodeURIComponent(path.slice('/communities/'.length))
      pageTitle = allCommunities.find(community => community.slug === slug)?.name || t('Komunitas')
    } else if (path === '/activity') pageTitle = t('Aktivitas')
    else if (path === '/messages') pageTitle = t('Pesan')
    else if (path === '/saved') pageTitle = t('Tersimpan')
    else if (path === '/profile' || path.startsWith('/profile/')) {
      const username = path.startsWith('/profile/') ? decodeURIComponent(path.slice('/profile/'.length)) : ''
      pageTitle = Object.values(usersById).find(user => user.username === username)?.name || t('Profil')
    } else if (path === '/settings') pageTitle = t('Pengaturan')
    else if (path === '/drafts') pageTitle = t('Draft cerita')
    else if (path.startsWith('/post/')) pageTitle = t('Cerita')
    else if (path === '/signin') pageTitle = t('Masuk')
    else if (path === '/signup') pageTitle = t('Buat akun')
    document.title = pageTitle === t('Unsaid beranda') ? 'Unsaid' : `${pageTitle} - unsaid`

    const iconLink = document.querySelector<HTMLLinkElement>('link[rel~="icon"]')
    if (!iconLink) return
    const updateFavicon = () => {
      const active = document.visibilityState === 'visible' && document.hasFocus()
      const palette = primaryColors.find(color => color.id === primaryColor) ?? primaryColors[0]
      const svg = orbitIconSvg({ accent: palette.dark, deep: palette.solid, monochrome: !active })
      iconLink.href = `data:image/svg+xml,${encodeURIComponent(svg)}`
    }
    updateFavicon()
    document.addEventListener('visibilitychange', updateFavicon)
    window.addEventListener('focus', updateFavicon)
    window.addEventListener('blur', updateFavicon)
    return () => {
      document.removeEventListener('visibilitychange', updateFavicon)
      window.removeEventListener('focus', updateFavicon)
      window.removeEventListener('blur', updateFavicon)
    }
  }, [location.pathname, allCommunities, usersById, primaryColor, t])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.dataset.reduceMotion = String(calm)
    document.documentElement.dataset.reduceTransparency = 'false'
  }, [theme, calm])
  useEffect(() => {
    const updateOnline = () => setIsOnline(navigator.onLine)
    const captureInstallPrompt = (event: Event) => { event.preventDefault(); setInstallPrompt(event) }
    window.addEventListener('online', updateOnline)
    window.addEventListener('offline', updateOnline)
    window.addEventListener('beforeinstallprompt', captureInstallPrompt)
    return () => {
      window.removeEventListener('online', updateOnline)
      window.removeEventListener('offline', updateOnline)
      window.removeEventListener('beforeinstallprompt', captureInstallPrompt)
    }
  }, [])

  useEffect(() => {
    if (writeStore('posts', posts)) writeStore('demo-feed-v1', true)
  }, [posts])
  useEffect(() => { writeStore('following', followedIds) }, [followedIds])
  useEffect(() => { writeStore('muted', mutedIds) }, [mutedIds])
  useEffect(() => { writeStore('blocked', blockedIds) }, [blockedIds])
  useEffect(() => { writeStore('joined', joinedIds) }, [joinedIds])
  useEffect(() => { writeStore('custom-communities', customCommunities) }, [customCommunities])
  useEffect(() => { writeStore('activity', activity) }, [activity])
  useEffect(() => {
    if (writeStore('conversations', conversations)) writeStore('demo-chat-v1', true)
  }, [conversations])
  useEffect(() => { writeStore('drafts', drafts) }, [drafts])
  useEffect(() => { writeStore('collections', collections) }, [collections])
  useEffect(() => { writeStore('saved-collections', savedCollections) }, [savedCollections])
  useEffect(() => { writeStore('profile', profileEdit) }, [profileEdit])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(''), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!composeOpen && !profileModalOpen) return
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function handleKey(event: KeyboardEvent) {
      if (event.defaultPrevented) return
      if (event.key === 'Escape') {
        setComposeOpen(false)
        setProfileModalOpen(false)
      }
      if (event.key !== 'Tab') return
      const controls = document.querySelector('[role="dialog"]')?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), textarea, input:not(:disabled), select, a[href]'
      )
      if (!controls?.length) return
      const first = controls[0], last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = oldOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [composeOpen, profileModalOpen])

  const unreadActivity = activity.filter((item) => !item.read).length
  const currentUser = usersById[currentUserId]
  const resetComposer = () => {
    setComposeText(''); setComposeTopic(''); setComposeCommunityId(''); setEditingPostId(''); setComposeAnonymous(false); setComposePoll(false); setPollQuestion(''); setPollOptions(['', '']); setComposeMedia(''); setComposeTrackId('')
  }
  const openComposer = (text = '', communityId = '') => { setEditingPostId(''); setComposeText(text); setComposeTrackId(''); setComposeCommunityId(communityId); setComposeOpen(true) }
  const toggleLike = (id: string) => setPosts((old) => old.map((post) => post.id === id ? { ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) } : post))
  const toggleBookmark = (id: string) => {
    const target = posts.find((post) => post.id === id)
    const next = !(target?.bookmarked)
    setPosts((old) => old.map((post) => post.id === id ? { ...post, bookmarked: next } : post))
    setSavedCollections((old) => {
      const updated = { ...old }
      if (next) updated['Favorit'] = Array.from(new Set([...(updated['Favorit'] || []), id]))
      else Object.keys(updated).forEach((name) => { updated[name] = updated[name].filter((postId) => postId !== id) })
      return updated
    })
    setToast(next ? t('Disimpan ke Favorit') : t('Dihapus dari tersimpan'))
  }
  const addToCollection = (postId: string, collection: string) => {
    setSavedCollections((old) => ({ ...old, [collection]: Array.from(new Set([...(old[collection] || []), postId])) }))
    setPosts((old) => old.map((post) => post.id === postId ? { ...post, bookmarked: true } : post))
    setToast(t('Disimpan ke ') + t(collection))
  }
  const toggleRepost = (id: string) => {
    setPosts((old) => old.map((post) => post.id === id ? { ...post, reposted: !post.reposted, reposts: post.reposts + (post.reposted ? -1 : 1) } : post))
    setToast(t('Status bagikan ulang diperbarui'))
  }
  const quotePost = (id: string) => {
    const post = posts.find((item) => item.id === id)
    if (!post) return
    const author = post.anonymous ? t('Seseorang') : usersById[post.userId]?.name || t('Seseorang')
    openComposer('“' + post.content.slice(0, 220) + (post.content.length > 220 ? '…' : '') + '” — ' + author + '\n\n')
    setComposeTopic(post.topic)
  }
  const votePoll = (postId: string, optionId: string) => {
    setPosts((old) => old.map((post) => {
      if (post.id !== postId || !post.poll || post.poll.votedOptionId) return post
      return { ...post, poll: { ...post.poll, votedOptionId: optionId, options: post.poll.options.map((option) => option.id === optionId ? { ...option, votes: option.votes + 1 } : option) } }
    }))
  }
  const hidePost = (id: string) => { setPosts((old) => old.filter((post) => post.id !== id)); setToast(t('Postingan disembunyikan dari beranda')) }
  const editPost = (id: string) => {
    const post = posts.find((item) => item.id === id)
    if (!post || post.userId !== currentUserId) return
    setEditingPostId(id); setComposeText(post.content); setComposeTopic(post.topic); setComposeCommunityId(post.communityId || '')
    setComposeTrackId(post.musicId || '')
    setComposeAnonymous(Boolean(post.anonymous)); setComposeMedia(post.media || ''); setComposePoll(Boolean(post.poll))
    setPollQuestion(post.poll?.question || ''); setPollOptions(post.poll?.options.map((option) => option.label) || ['', ''])
    setComposeOpen(true)
  }
  const deletePost = (id: string) => {
    if (!window.confirm(t('Hapus cerita ini? Tindakan ini tidak bisa dibatalkan.'))) return
    setPosts((old) => old.filter((post) => post.id !== id))
    setSavedCollections((old) => Object.fromEntries(Object.entries(old).map(([name, ids]) => [name, ids.filter((postId) => postId !== id)])))
    setToast(t('Cerita dihapus'))
  }
  const toggleFollow = (id: string) => {
    if (blockedIds.includes(id)) { setToast(t('Akun yang diblokir tidak bisa diikuti')); return }
    setFollowedIds((old) => old.includes(id) ? old.filter((item) => item !== id) : [...old, id])
    setToast(followedIds.includes(id) ? t('Kamu berhenti mengikuti akun ini') : t('Akun diikuti'))
  }
  const muteAuthor = (id: string) => {
    setMutedIds((old) => old.includes(id) ? old : [...old, id])
    setToast(t('Cerita dari akun ini disenyapkan'))
  }
  const blockAuthor = (id: string) => {
    if (id === currentUserId) return
    if (!window.confirm(t('Blokir akun ini? Cerita dan interaksinya akan disembunyikan dari akun demo.'))) return
    setBlockedIds((old) => old.includes(id) ? old : [...old, id])
    setFollowedIds((old) => old.filter((userId) => userId !== id))
    setToast(t('Akun diblokir di perangkat ini'))
  }
  const unblockAuthor = (id: string) => { setBlockedIds((old) => old.filter((userId) => userId !== id)); setToast(t('Akun dibuka blokirnya')) }
  const unmuteAuthor = (id: string) => { setMutedIds((old) => old.filter((userId) => userId !== id)); setToast(t('Akun tidak lagi disenyapkan')) }
  const toggleCommunity = (id: string) => {
    setJoinedIds((old) => old.includes(id) ? old.filter((item) => item !== id) : [...old, id])
    setToast(joinedIds.includes(id) ? t('Kamu keluar dari komunitas') : t('Selamat datang di komunitas'))
  }
  const addReply = (postId: string, text: string, parentId?: string) => {
    const reply: Reply = { id: 'r-' + (crypto.randomUUID?.() ?? Date.now()), userId: currentUserId, parentId, content: text, createdAt: 'baru saja', likes: 0 }
    setPosts((old) => old.map((post) => post.id === postId ? { ...post, replyCount: post.replyCount + 1, replies: [...post.replies, reply] } : post))
    setToast(t('Balasanmu sudah dikirim'))
  }
  const submitPost = () => {
    const composedText = composeText
    const musicId = getTrack(composeTrackId)?.id
    if (!composedText.trim() && !composeMedia && !composePoll && !musicId) { setToast(t('Tulis sesuatu dulu sebelum membagikan')); return }
    if (composePoll && (pollOptions.filter((option: string) => option.trim()).length < 2)) { setToast(t('Polling perlu setidaknya dua pilihan')); return }
    const now = Date.now()
    const topic = composeTopic.trim().replace(/^#/, '') || 'cerita'
    const poll = composePoll ? { question: pollQuestion.trim() || 'Pilih yang paling menggambarkanmu', options: pollOptions.filter((option: string) => option.trim()).map((label: string, index: number) => ({ id: 'new-opt-' + index, label: label.trim(), votes: 0 })), closesAt: '3 hari lagi' } : undefined
    if (editingPostId) {
      setPosts((old) => old.map((post) => post.id === editingPostId ? { ...post, content: composedText.trim(), topic, communityId: composeCommunityId || undefined, anonymous: composeAnonymous, media: composeMedia || undefined, poll, musicId } : post))
      setComposeOpen(false); resetComposer(); setToast(t('Cerita diperbarui')); return
    }
    const newPost: Post = {
      id: 'p-new-' + now, userId: currentUserId, createdAt: 'baru saja', content: composedText.trim(), topic, communityId: composeCommunityId || undefined,
      likes: 0, replyCount: 0, reposts: 0, liked: false, reposted: false, bookmarked: false,
      anonymous: composeAnonymous, media: composeMedia || undefined, mediaAlt: 'Gambar yang kamu bagikan', replies: [],
      poll, musicId,
    }
    setPosts((old) => [newPost, ...old])
    setComposeOpen(false); resetComposer(); setToast(t('Ceritamu sudah dibagikan')); navigate('/home')
  }
  const saveDraft = () => {
    const composedText = composeText
    if (!composedText.trim() && !composeTrackId) { setToast(t('Draft kosong tidak disimpan')); return }
    setDrafts((old) => [{ id: 'd-' + Date.now(), content: composedText, musicId: getTrack(composeTrackId)?.id, createdAt: 'baru saja' }, ...old])
    setComposeOpen(false); setEditingPostId(''); setToast(t('Draft disimpan'))
  }
  const toggleActivityRead = (id: string) => setActivity((old) => old.map((item) => item.id === id ? { ...item, read: true } : item))
  const markAllRead = () => { setActivity((old) => old.map((item) => ({ ...item, read: true }))); setToast(t('Semua aktivitas ditandai sudah dibaca')) }
  const sendMessage = (conversationId: string, text: string, attachment?: ChatAttachment) => {
    const clean = text.trim()
    if (!clean && !attachment) return
    const message: ChatMessage = {
      id: 'm-' + (crypto.randomUUID?.() ?? Date.now()),
      senderId: currentUserId, text: clean, createdAt: 'baru saja', read: true, attachment,
    }
    setConversations(previous => {
      const existing = previous.find(item => item.id === conversationId)
      if (!existing) return previous
      return [{ ...existing, messages: [...existing.messages, message], unread: 0 }, ...previous.filter(item => item.id !== conversationId)]
    })
  }
  const sendStoryTo = (postId: string, recipientId: string) => {
    const recipient = usersById[recipientId]
    if (!recipient || recipientId === currentUserId || blockedIds.includes(recipientId)) return
    const message: ChatMessage = {
      id: 'm-share-' + (crypto.randomUUID?.() ?? Date.now()),
      senderId: currentUserId,
      text: 'Membagikan cerita',
      sharedPostId: postId,
      createdAt: 'baru saja',
      read: true,
    }
    setConversations(previous => {
      const existing = previous.find(item => item.participantId === recipientId)
      if (!existing) return [{ id: 'dm-' + recipientId, participantId: recipientId, messages: [message], unread: 0 }, ...previous]
      return [{ ...existing, messages: [...existing.messages, message] }, ...previous.filter(item => item.id !== existing.id)]
    })
    setToast(t('Cerita dikirim ke ') + recipient.name)
  }
  const openConversation = (conversationId: string) => {
    setSelectedConversationId(conversationId)
    setConversations((old) => old.map((conversation) => conversation.id === conversationId ? { ...conversation, unread: 0 } : conversation))
  }
  const toggleConversationPinned = (conversationId: string) => setConversations(old => old.map(conversation => conversation.id === conversationId ? { ...conversation, pinned: !conversation.pinned } : conversation))
  const toggleConversationMuted = (conversationId: string) => setConversations(old => old.map(conversation => conversation.id === conversationId ? { ...conversation, muted: !conversation.muted } : conversation))
  const deleteConversation = (conversationId: string) => {
    setConversations(old => old.filter(conversation => conversation.id !== conversationId))
    setSelectedConversationId(selected => selected === conversationId ? '' : selected)
    setToast(t('Percakapan dihapus dari inbox'))
  }
  const blockConversationParticipant = (userId: string) => {
    setSelectedConversationId('')
    blockAuthor(userId)
  }
  const markConversationUnread = (conversationId: string) => setConversations(old => old.map(conversation => conversation.id === conversationId ? { ...conversation, unread: Math.max(1, conversation.unread) } : conversation))
  const markConversationRead = (conversationId: string) => setConversations(old => old.map(conversation => conversation.id === conversationId ? { ...conversation, unread: 0 } : conversation))
  const startConversation = (participantId: string) => {
    const existing = conversations.find((conversation) => conversation.participantId === participantId)
    if (existing) { openConversation(existing.id); return }
    if (!usersById[participantId] || participantId === currentUserId || blockedIds.includes(participantId)) return
    const conversation: Conversation = { id: 'dm-' + participantId, participantId, messages: [], unread: 0 }
    setConversations(old => old.some(item => item.participantId === participantId) ? old : [conversation, ...old])
    setSelectedConversationId(conversation.id)
  }
  const createCollection = () => {
    const clean = newCollection.trim()
    if (!clean) return
    if (collections.includes(clean)) { setToast(t('Nama koleksi sudah digunakan')); return }
    setCollections((old) => [...old, clean]); setSelectedCollection(clean); setNewCollection(''); setToast(t('Koleksi dibuat'))
  }
  const installApp = async () => {
    if (installPrompt?.prompt) {
      await installPrompt.prompt()
      const choice = await installPrompt.userChoice
      setToast(choice?.outcome === 'accepted' ? t('Unsaid ditambahkan ke layar utama') : t('Kamu bisa memasangnya kapan saja dari menu browser'))
      setInstallPrompt(null)
      return
    }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
    setToast(ios ? t('Di Safari, tekan Bagikan lalu pilih Tambahkan ke Layar Utama.') : t('Buka menu browser, lalu pilih Install app atau Tambahkan ke layar utama.'))
  }
  const createCommunity = (name: string, description: string, icon: string, color: string, cover: string) => {
    const cleanName = name.trim()
    const timestamp = Date.now()
    const slug = cleanName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '') || 'ruang-' + timestamp.toString(36)
    if (allCommunities.some(item => item.slug === slug || item.name.toLowerCase() === cleanName.toLowerCase())) {
      return t('Sudah ada ruang dengan nama serupa')
    }
    const community: Community = { id: 'c-custom-' + timestamp, name: cleanName, slug, description: description.trim(), members: 1, postsToday: 0, topic: slug, icon, color, cover }
    setCustomCommunities((old) => [...old, community])
    setJoinedIds((old) => [...old, community.id])
    setToast(t('Ruang “') + cleanName + t('” dibuat'))
    navigate('/communities/' + slug)
  }
  const removeDraft = (id: string) => setDrafts((old) => old.filter((draft) => draft.id !== id))
  const updateProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setProfileModalOpen(false); setToast(t('Profil diperbarui'))
  }
  const goToPost = (id: string) => navigate('/post/' + id)
  const model = {
    primaryColor, setPrimaryColor,
    createCommunityOpen, setCreateCommunityOpen,
    posts, setPosts, usersById, currentUser, followedIds, mutedIds, blockedIds, joinedIds, activity, conversations, drafts,
    readingSize, setReadingSize, readingCustomSize, setReadingCustomSize, calm, communities: allCommunities, isOnline, installAvailable: Boolean(installPrompt), installApp,
    collections, savedCollections, profileEdit, setProfileEdit, unreadActivity, toast, setToast,
    composeOpen, setComposeOpen, composeText, setComposeText, composeTrackId, setComposeTrackId, composeTopic, setComposeTopic, composeCommunityId, setComposeCommunityId, editingPostId,
    composeAnonymous, setComposeAnonymous, composePoll, setComposePoll, pollQuestion, setPollQuestion,
    pollOptions, setPollOptions, composeMedia, setComposeMedia, feedTab, setFeedTab,
    searchQuery, setSearchQuery, communityQuery, setCommunityQuery, selectedConversationId,
    setSelectedConversationId, profileTab, setProfileTab,
    selectedCollection, setSelectedCollection, profileModalOpen, setProfileModalOpen,
    newCollection, setNewCollection, toggleLike, toggleBookmark, addToCollection, toggleRepost,
    votePoll, hidePost, editPost, deletePost, muteAuthor, blockAuthor, unblockAuthor, unmuteAuthor, toggleFollow, toggleCommunity, addReply, submitPost, saveDraft, quotePost,
    resetComposer, openComposer, toggleActivityRead, markAllRead, sendMessage, openConversation, startConversation, createCollection,
    removeDraft, updateProfile, goToPost, createCommunity, setSharedStoryId,
  }
  useEffect(() => {
    const searchShortcut = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey) || composeOpen || profileModalOpen) return
      event.preventDefault()
      navigate('/discover')
      requestAnimationFrame(() => document.querySelector<HTMLInputElement>('.discover-search input')?.focus())
    }
    window.addEventListener('keydown', searchShortcut)
    return () => window.removeEventListener('keydown', searchShortcut)
  }, [navigate, composeOpen, profileModalOpen])

  const blankShell = ['/', '/welcome', '/signin', '/signup'].includes(location.pathname)
  const messagesOnly = location.pathname === '/messages'
  const settingsOnly = location.pathname === '/settings'
  const sharedStory = posts.find(post => post.id === sharedStoryId)
  const recipientIds = [...new Set([...conversations.map(item => item.participantId), ...followedIds])]
  const recipients = recipientIds.filter(id => id !== currentUserId && !blockedIds.includes(id))
    .map(id => usersById[id]).filter(Boolean)

  return <EffectsContext.Provider value={true}>
    <MotionConfig reducedMotion={calm ? 'always' : 'user'} transition={{ duration: calm ? 0 : 0.18 }}>
    <div className={['app-frame', blankShell && 'app-frame-blank', messagesOnly && 'app-frame-messages', settingsOnly && 'app-frame-settings'].filter(Boolean).join(' ')}>
    {blankShell ? <main className="blank-route"><Routes>
      <Route path="/" element={<WelcomePage calm={calm} />} />
      <Route path="/welcome" element={<Navigate to="/" replace />} />
      <Route path="/signin" element={<AuthPage mode="signin" model={model} />} />
      <Route path="/signup" element={<AuthPage mode="signup" model={model} />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes></main> : <>
      <aside className="left-rail"><DesktopNav model={model} /></aside>
      <header className="mobile-header">
        <Link to="/home" aria-label={t('Unsaid beranda')}><Wordmark /></Link>
        <Link to="/discover" className="icon-button" aria-label={t('Cari')}
          onClick={() => {
            if (location.pathname === '/discover') document.getElementById('discover-query')?.focus()
          }}><Search size={22} /></Link>
      </header>
      <main className="main-column">
        {!model.isOnline && <div className="offline-banner"><span />{t('Kamu sedang offline. Cerita tersimpan di perangkat ini.')}</div>}
        <Routes>
          <Route path="/home" element={<Suspense fallback={<FeedLoadStage phase="spinner" />}><HomePage model={model} /></Suspense>} />
          <Route path="/discover" element={<ApiPageLoader key={location.pathname} kind="discover"><DiscoverPage model={model} /></ApiPageLoader>} />
          <Route path="/communities" element={<ApiPageLoader key={location.pathname} kind="communities"><CommunitiesPage model={model} /></ApiPageLoader>} />
          <Route path="/communities/:slug" element={<ApiPageLoader key={location.pathname} kind="communities"><CommunityPage model={model} /></ApiPageLoader>} />
          <Route path="/activity" element={<ApiPageLoader key={location.pathname} kind="activity"><ActivityPage model={model} /></ApiPageLoader>} />
          <Route path="/messages" element={<Suspense fallback={<PageSkeleton kind="messages" />}><ApiPageLoader key={location.pathname} kind="messages"><MessagesPage conversations={conversations} usersById={usersById}
            posts={posts} currentUserId={currentUserId} blockedIds={blockedIds} selectedId={selectedConversationId}
            openConversation={openConversation} closeConversation={() => setSelectedConversationId('')}
            toggleConversationPinned={toggleConversationPinned} toggleConversationMuted={toggleConversationMuted}
            deleteConversation={deleteConversation} blockParticipant={blockConversationParticipant}
            markConversationUnread={markConversationUnread} markConversationRead={markConversationRead}
            startConversation={startConversation} sendMessage={sendMessage} calm={calm} /></ApiPageLoader></Suspense>} />
          <Route path="/saved" element={<ApiPageLoader key={location.pathname} kind="saved"><SavedPage model={model} /></ApiPageLoader>} />
          <Route path="/profile" element={<ApiPageLoader key={location.pathname} kind="profile"><ProfilePage model={model} /></ApiPageLoader>} />
          <Route path="/profile/:username" element={<ApiPageLoader key={location.pathname} kind="profile"><ProfilePage model={model} /></ApiPageLoader>} />
          <Route path="/settings" element={<ApiPageLoader key={location.pathname} kind="settings"><SettingsPage model={model} /></ApiPageLoader>} />
          <Route path="/drafts" element={<ApiPageLoader key={location.pathname} kind="drafts"><DraftsPage model={model} /></ApiPageLoader>} />
          <Route path="/post/:postId" element={<ApiPageLoader key={location.pathname} kind="thread"><PostPage model={model} /></ApiPageLoader>} />
          <Route path="*" element={<Navigate to="/home" replace />} />
        </Routes>
      </main>
      {!messagesOnly && !settingsOnly && <aside className="right-rail"><RightRail model={model} /></aside>}
      <ReaderDock compose={() => openComposer()} contextAction={() => setCreateCommunityOpen(true)} contextLabel={t('Buat komunitas')} unread={unreadActivity} />
    </>}
    <AnimatePresence>{(composeOpen || profileModalOpen) && <motion.div
      key="editor" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: calm ? 0 : 0.16 }} className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) { setComposeOpen(false); setProfileModalOpen(false) } }}>
      {composeOpen && <Composer model={model} />}
      {profileModalOpen && <ProfileEditor model={model} />}
    </motion.div>}</AnimatePresence>
    {sharedStory && <SendStoryDialog post={sharedStory} recipients={recipients}
      onClose={() => setSharedStoryId('')} onCopied={() => setToast(t('Tautan cerita disalin'))}
      onSend={recipientIds => recipientIds.forEach(recipientId => sendStoryTo(sharedStory.id, recipientId))} />}
    <Toast message={toast} onClose={() => setToast('')} />
  </div></MotionConfig></EffectsContext.Provider>
}

export type Model = Record<string, any>

function DesktopNav({ model }: { model: Model }) {
  const t = useT()
  const items = [
    { to: '/home', label: t('Beranda'), Icon: Home }, { to: '/discover', label: t('Jelajahi'), Icon: Compass },
    { to: '/communities', label: t('Komunitas'), Icon: UsersRound }, { to: '/activity', label: t('Aktivitas'), Icon: Bell, badge: model.unreadActivity },
    { to: '/messages', label: t('Pesan'), Icon: MessageCircle }, { to: '/saved', label: t('Tersimpan'), Icon: Bookmark },
  ]
  return <div className="desktop-nav-inner">
    <Link to="/home" className="nav-brand"><Wordmark /></Link>
    <nav className="nav-links" aria-label={t('Navigasi utama')}>
      {items.map(({ to, label, Icon, badge }) => <NavLink key={to} to={to} end={to === '/home'} className={({ isActive }) => 'nav-link ' + (isActive ? 'nav-link-active' : '')}>
        <Icon size={20} strokeWidth={1.8} /><span>{label}</span>{(badge || 0) > 0 && <em className="nav-badge">{(badge || 0) > 9 ? '9+' : badge}</em>}
      </NavLink>)}
      <NavLink to="/profile" className={({ isActive }) => 'nav-link ' + (isActive ? 'nav-link-active' : '')}><UserRound size={20} strokeWidth={1.8} /><span>{t('Profil')}</span></NavLink>
      <NavLink to="/settings" className={({ isActive }) => 'nav-link ' + (isActive ? 'nav-link-active' : '')}><Settings2 size={20} strokeWidth={1.8} /><span>{t('Pengaturan')}</span></NavLink>
    </nav>
    <ReaderButton className="button button-primary nav-compose" variant="filled" tint="var(--brand-action)"
      icon={<Plus size={19} />} onClick={() => model.openComposer()}>{t('Tulis cerita')}</ReaderButton>
  </div>
}

function RightRail({ model }: { model: Model }) {
  const t = useT()
  const navigate = useNavigate()
  const suggestions = suggestedUserIds.map((id: string) => model.usersById[id]).filter(Boolean)
  return <div className="right-rail-inner">
    <label className="search-pill"><Search size={18} /><input value={model.searchQuery} onChange={(event) => model.setSearchQuery(event.target.value)} onFocus={() => navigate('/discover')} placeholder={t('Cari cerita, topik, orang')} /><kbd>⌘ K</kbd></label>
    <section className="rail-box rail-trending"><SectionLabel action={<button className="quiet-link" onClick={() => navigate('/discover')}>{t('Lihat semua')}</button>}>{t('Sedang ramai')}</SectionLabel>
      {trendingTopics.slice(0, 5).map((item, index) => <button key={item.tag} className="trend-row" onClick={() => { model.setSearchQuery(item.tag); navigate('/discover') }}><span className="trend-rank">0{index + 1}</span><span className="trend-content"><strong>#{item.tag}</strong><small>{item.posts} {t('obrolan')}</small></span><ChevronRight size={15} /></button>)}
    </section>
    <section className="rail-box"><SectionLabel action={<button className="quiet-link" onClick={() => navigate('/profile')}>{t('Lihat semua')}</button>}>{t('Mungkin kamu kenal')}</SectionLabel>
      {suggestions.slice(0, 3).map((user: User) => <div className="suggest-row" key={user.id}><Link to={'/profile/' + user.username}><Avatar user={user} size="sm" /></Link><Link className="suggest-text" to={'/profile/' + user.username}><strong>{user.name}</strong><small>@{user.username}</small></Link><button className={'button button-small ' + (model.followedIds.includes(user.id) ? 'button-following' : 'button-outline')} onClick={() => model.toggleFollow(user.id)}>{model.followedIds.includes(user.id) ? t('Diikuti') : t('Ikuti')}</button></div>)}
    </section>
    <section className="rail-box rail-communities"><SectionLabel action={<button className="quiet-link" onClick={() => navigate('/communities')}>{t('Jelajahi')}</button>}>{t('Ruang untukmu')}</SectionLabel>
      {model.communities.slice(0, 3).map((community: Community) => { const visual = resolveCommunityVisual(community); const Icon = communityIcons[visual.icon] || MessageCircle; return <Link key={community.id} to={'/communities/' + community.slug} className="rail-community"><span className={'community-stamp cover-color-' + visual.color}><Icon size={16} /></span><span><strong>{community.name}</strong><small>{formatCount(community.members)} {t('anggota')}</small></span></Link> })}
    </section>
    <footer className="rail-footer"><span>{t('tentang')}</span><span>{t('pedoman komunitas')}</span><span>{t('privasi')}</span><span>© 2026 LangitKode.id Studio</span></footer>
  </div>
}

function PageHeader({ title, action }: { title: string; action?: ReactNode }) {
  return <div className="page-header"><div><h1>{title}</h1></div>{action}</div>
}

function DiscoverPage({ model }: { model: Model }) {
  const t = useT()
  const navigate = useNavigate()
  const query = model.searchQuery.trim().toLowerCase()
  const discoverPosts = model.posts.filter((post: Post) => !model.blockedIds.includes(post.userId) && !model.mutedIds.includes(post.userId))
  const results = query ? discoverPosts.filter((post: Post) => {
    const author = model.usersById[post.userId]
    return (post.content + ' ' + post.topic + ' ' + (author?.name || '') + ' ' + (author?.username || '')).toLowerCase().includes(query.replace(/^#/, ''))
  }) : discoverPosts.slice(0, 6)
  const people = users.filter((user) => user.id !== currentUserId && !model.blockedIds.includes(user.id) && (user.name + user.username + user.bio + user.interests.join(' ')).toLowerCase().includes(query))
  return <>
    <PageHeader title={t('Jelajahi')} />
    <div className="discover-search"><Search size={19} aria-hidden="true" />
      <input id="discover-query" type="search" aria-label={t('Cari orang, topik, atau cerita')} autoFocus
        value={model.searchQuery} onChange={event => model.setSearchQuery(event.target.value)}
        placeholder={t('Cari orang, topik, cerita...')} />
      {query && <button type="button" className="icon-button quiet" onClick={() => {
        model.setSearchQuery('')
        document.getElementById('discover-query')?.focus()
      }} aria-label={t('Hapus pencarian')}><X size={17} /></button>}
    </div>
<PageContentLoading kind="discover">    {!query && <section className="discover-block"><SectionLabel action={<button className="quiet-link" onClick={() => model.setToast(t('Topik diperbarui setiap hari'))}>{t('Tren hari ini')}</button>}>{t('Percakapan pilihan')}</SectionLabel><div className="trending-grid">{trendingTopics.slice(0, 6).map((item, index) => <button key={item.tag} className="trending-card" onClick={() => model.setSearchQuery(item.tag)}><span className="trending-index">0{index + 1} · {item.posts} {t('obrolan')}</span><strong>#{item.tag}</strong><small>{item.note}</small></button>)}</div></section>}
    {!query && <section className="discover-block"><SectionLabel action={<button className="quiet-link" onClick={() => navigate('/communities')}>{t('Lihat semua')}</button>}>{t('Komunitas buat disinggahi')}</SectionLabel><div className="community-horizontal">{model.communities.slice(0, 3).map((community: Community) => <CommunityCard key={community.id} community={community} model={model} compact />)}</div></section>}
    {query && <section className="discover-block"><SectionLabel>{t('Orang')}</SectionLabel>{people.length ? <div className="people-result-list">{people.slice(0, 6).map((user) => <PersonRow key={user.id} user={user} model={model} />)}</div> : <p className="muted empty-inline">{t('Belum ada orang yang cocok dengan pencarian ini.')}</p>}</section>}
    <section className="discover-block"><SectionLabel>{query ? t('Cerita yang cocok') : t('Mungkin kamu suka')}</SectionLabel>{results.length ? <div className="post-list compact-list">{results.slice(0, 12).map((post: Post) => <PostCard key={post.id} post={post} usersById={model.usersById} followedIds={model.followedIds} onFollowAuthor={model.toggleFollow} onLike={model.toggleLike} onBookmark={model.toggleBookmark} onRepost={model.toggleRepost} onOpen={model.goToPost} onReply={model.goToPost} onVote={model.votePoll} onHide={model.hidePost} onEdit={model.editPost} onDelete={model.deletePost} onMuteAuthor={model.muteAuthor} onBlockAuthor={model.blockAuthor} onQuote={model.quotePost} onShare={model.setSharedStoryId} onToast={model.setToast} />)}</div> : <EmptyState Icon={Search} title={t('Belum ada hasil')} copy={t('Coba kata lain atau jelajahi topik yang sedang ramai.')} />}</section></PageContentLoading>
  </>
}

function CommunitiesPage({ model }: { model: Model }) {
  const t = useT()
  const [tab, setTab] = useState('Untukmu')
  const list = tab === 'Diikuti' ? model.communities.filter((item: Community) => model.joinedIds.includes(item.id)) : model.communities.filter((item: Community) => !model.communityQuery || (item.name + item.description + item.topic).toLowerCase().includes(model.communityQuery.toLowerCase()))
  return <>
    <PageHeader title={t('Komunitas')} action={<button className="icon-button quiet community-create-desktop" onClick={() => model.setCreateCommunityOpen(true)} aria-label={t('Buat komunitas')} title={t('Buat komunitas')}><Plus size={19} /></button>} />
    <div className="discover-search community-search"><Search size={18} /><input value={model.communityQuery} onChange={(event) => model.setCommunityQuery(event.target.value)} placeholder={t('Cari komunitas')} /></div>
    <AppTabs label={t('Komunitas')} tabs={['Untukmu', {
      value: 'Diikuti', label: <>{t('Diikuti')} <span className="following-count">{model.joinedIds.length}</span></>,
    }]} value={tab} onChange={setTab}>
    <PageContentLoading kind="communities">{list.length ? <div className="community-grid">{list.map((community: Community) => <CommunityCard key={community.id} community={community} model={model} />)}</div> : <EmptyState Icon={UsersRound} title={tab === 'Diikuti' ? t('Belum ada komunitas diikuti') : t('Tidak ada komunitas ditemukan')} copy={tab === 'Diikuti' ? t('Gabung ke ruang yang terasa cocok denganmu.') : t('Coba kata kunci lain.')} />}
    </PageContentLoading></AppTabs>
    {model.createCommunityOpen && <CreateCommunityV1 onClose={() => model.setCreateCommunityOpen(false)} onCreate={model.createCommunity} />}
  </>
}

function resolveCommunityVisual(community: Community) {
  const text = `${community.name} ${community.topic}`.toLowerCase()
  const presets = [
    { test: /karier|kerja|bisnis/, icon: 'briefcase', color: 'blue', cover: 'motif-lines' },
    { test: /kampus|kuliah|belajar|sekolah/, icon: 'graduation', color: 'green', cover: 'motif-grid' },
    { test: /film|serial|series|tonton/, icon: 'film', color: 'purple', cover: 'motif-frame' },
    { test: /relasi|kita|keluarga|teman/, icon: 'heart', color: 'rose', cover: 'motif-orbit' },
    { test: /kopi|cafe|kafe/, icon: 'coffee', color: 'coffee', cover: 'motif-sun' },
    { test: /teknologi|tech|gadget|coding/, icon: 'cpu', color: 'slate', cover: 'motif-grid' },
    { test: /uang|keuangan|finansial|investasi/, icon: 'wallet', color: 'sand', cover: 'motif-lines' },
    { test: /musik|lagu|playlist/, icon: 'music', color: 'lilac', cover: 'motif-waves' },
    { test: /jalan|pulang|perjalanan|travel/, icon: 'map', color: 'sky', cover: 'motif-waves' },
  ]
  const inferred = presets.find(preset => preset.test.test(text)) || { icon: 'message', color: 'coral', cover: 'motif-orbit' }
  const color = communityColorChoices.some(choice => choice.id === community.color) ? community.color! : inferred.color
  const icon = communityIcons[community.icon || ''] ? community.icon! : inferred.icon
  const cover = community.cover?.startsWith('motif-') ? community.cover : inferred.cover
  return { icon, color, cover }
}

function CommunityCard({ community, model, compact = false }: { community: Community; model: Model; compact?: boolean }) {
  const t = useT()
  const visual = resolveCommunityVisual(community)
  const CommunityIcon = communityIcons[visual.icon] || MessageCircle
  return <article className={'community-card ' + (compact ? 'community-card-compact' : '')}>
    <Link to={'/communities/' + community.slug} className={'community-cover cover-color-' + visual.color + ' ' + visual.cover} aria-label={community.name}><span className="cover-symbol"><CommunityIcon size={21} strokeWidth={1.8} /></span><span className="cover-title">{community.name}</span></Link>
    <div className="community-card-body"><div className="community-name-line"><Link to={'/communities/' + community.slug}><h3>{community.name}</h3></Link><button className={'button button-small ' + (model.joinedIds.includes(community.id) ? 'button-following' : 'button-primary')} onClick={() => model.toggleCommunity(community.id)}>{model.joinedIds.includes(community.id) ? t('Diikuti') : t('Gabung')}</button></div>
      <p>{community.description}</p><div className="community-meta"><span><UsersRound size={13} />{formatCount(community.members)} {t('anggota')}</span><span><Sparkles size={13} />{community.postsToday} {t('cerita hari ini')}</span></div>
    </div>
  </article>
}

function CommunityPage({ model }: { model: Model }) {
  const t = useT()
  const { slug = '' } = useParams()
  const coverRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: coverRef, offset: ['start start', 'end start'] })
  const coverParallax = useTransform(scrollYProgress, [0, 1], [0, 16])
  const community = model.communities.find((item: Community) => item.slug === slug)
  const posts = community ? model.posts.filter((post: Post) => !model.blockedIds.includes(post.userId) && !model.mutedIds.includes(post.userId) && (post.communityId === community.id || post.topic === community.topic)) : []
  if (!community) return <EmptyState Icon={UsersRound} title={t('Ruang tidak ditemukan')} copy={t('Komunitas ini mungkin sudah tidak tersedia.')} />
  const visual = resolveCommunityVisual(community)
  const CommunityIcon = communityIcons[visual.icon] || MessageCircle
  return <>
    <div ref={coverRef} className={'community-cover community-detail-cover cover-color-' + visual.color + ' ' + visual.cover}><motion.span className="community-cover-parallax" style={{ y: coverParallax }} aria-hidden="true" /><Link className="cover-back" to="/communities"><ArrowLeft size={18} />{t('Semua komunitas')}</Link><span className="cover-symbol"><CommunityIcon size={21} strokeWidth={1.8} /></span><span className="cover-title">{community.name}</span></div>
    <div className="community-detail-heading"><div><h1>{community.name}</h1><span>unsaid.id/c/{community.slug}</span></div><button className={'button ' + (model.joinedIds.includes(community.id) ? 'button-following' : 'button-primary')} onClick={() => model.toggleCommunity(community.id)}>{model.joinedIds.includes(community.id) ? t('Diikuti') : t('Gabung ruang')}</button></div>
    <p className="community-detail-description">{community.description}</p>
    <div className="community-detail-stats"><span><strong>{formatCount(community.members)}</strong> {t('anggota')}</span><span><strong>{community.postsToday}</strong> {t('cerita hari ini')}</span><span>{t('Topik')} <strong>#{community.topic}</strong></span></div>
    <div className="quick-composer"><Avatar user={model.currentUser} /><button className="quick-composer-placeholder" onClick={() => { model.setComposeTopic(community.topic); model.openComposer('', community.id) }}>{t('Bagikan sesuatu ke ruang ini')}</button><button className="quick-compose-icon" onClick={() => { model.setComposeTopic(community.topic); model.openComposer('', community.id) }} aria-label={t('Tulis cerita')}><PenLine size={18} /></button></div>
    <PageContentLoading kind="communities"><SectionLabel>{t('Obrolan terbaru')}</SectionLabel>{posts.length ? <div className="post-list">{posts.slice(0, 20).map((post: Post) => <PostCard key={post.id} post={post} usersById={model.usersById} followedIds={model.followedIds} onFollowAuthor={model.toggleFollow} onLike={model.toggleLike} onBookmark={model.toggleBookmark} onRepost={model.toggleRepost} onOpen={model.goToPost} onReply={model.goToPost} onVote={model.votePoll} onHide={model.hidePost} onEdit={model.editPost} onDelete={model.deletePost} onMuteAuthor={model.muteAuthor} onBlockAuthor={model.blockAuthor} onQuote={model.quotePost} onShare={model.setSharedStoryId} onToast={model.setToast} />)}</div> : <EmptyState Icon={MessageCircle} title={t('Jadi yang pertama bercerita')} copy={t('Ruang ini masih tenang. Mulai obrolan kecil hari ini.')} />}
    </PageContentLoading>
  </>
}

function ActivityPage({ model }: { model: Model }) {
  const t = useT()
  const [tab, setTab] = useState('Semua')
  const navigate = useNavigate()
  const visible = model.activity.filter((item: ActivityItem) => tab === 'Semua' || (tab === 'Sebutan' && item.type === 'mention') || (tab === 'Mengikuti' && item.type === 'follow'))
  const openItem = (item: ActivityItem) => {
    model.toggleActivityRead(item.id)
    if (item.postId) navigate('/post/' + item.postId)
    else if (item.type === 'follow') navigate('/profile/' + model.usersById[item.actorId]?.username)
    else if (item.type === 'community') navigate('/communities')
  }
  return <>
    <PageHeader title={t('Aktivitas')} action={<button className="quiet-link" onClick={model.markAllRead}>{t('Tandai semua dibaca')}</button>} />
    <AppTabs label={t('Jenis aktivitas')} tabs={[{
      value: 'Semua', label: <>{t('Semua')} {model.unreadActivity > 0 && <span className="unread-dot" />}</>,
    }, 'Sebutan', 'Mengikuti']} value={tab} onChange={setTab}>
    <PageContentLoading kind="activity"><div className="activity-list">{visible.length ? visible.map((item: ActivityItem) => <ActivityRow key={item.id} item={item} model={model} onOpen={() => openItem(item)} />) : <EmptyState Icon={Bell} title={t('Belum ada aktivitas')} copy={t('Saat seseorang merespons ceritamu, kamu akan melihatnya di sini.')} />}</div></PageContentLoading>
    </AppTabs>
  </>
}

function ActivityRow({ item, model, onOpen }: { item: ActivityItem; model: Model; onOpen: () => void }) {
  const t = useT()
  const timeLabel = useTimeLabel()
  const actor = model.usersById[item.actorId] || model.usersById['u-1']
  const text = item.type === 'like' ? t('menyukai ceritamu') : item.type === 'reply' ? t('membalas ceritamu') : item.type === 'follow' ? t('mulai mengikutimu') : item.type === 'repost' ? t('membagikan ulang ceritamu') : item.type === 'mention' ? t('menyebutmu dalam percakapan') : item.text || t('membagikan kabar komunitas')
  return <button className={'activity-row ' + (!item.read ? 'activity-unread' : '')} onClick={onOpen}><Avatar user={actor} size="sm" /><span className="activity-copy"><span><strong>{actor.name}</strong> {text} <time>{timeLabel(item.createdAt)}</time></span>{item.text && item.type !== 'community' && <small>“{item.text}”</small>}{item.postId && <small className="activity-post-preview">{model.posts.find((post: Post) => post.id === item.postId)?.content.slice(0, 80)}…</small>}</span>{!item.read && <i className="unread-dot" />}</button>
}

function SavedPage({ model }: { model: Model }) {
  const t = useT()
  const posts = model.posts.filter((post: Post) => (model.savedCollections[model.selectedCollection] || []).includes(post.id) && !model.blockedIds.includes(post.userId))
  return <>
    <PageHeader title={t('Tersimpan')} action={<button className="icon-button quiet" aria-label={t('Buat koleksi')} onClick={() => document.getElementById('collection-name')?.focus()}><Plus size={19} /></button>} />
    <p className="page-intro">{t('Simpan cerita yang ingin kamu baca lagi, tanpa batas waktu.')}</p>
    <form className="collection-create" onSubmit={(event) => { event.preventDefault(); model.createCollection() }}><input id="collection-name" value={model.newCollection} onChange={(event) => model.setNewCollection(event.target.value)} placeholder={t('Nama koleksi baru')} /><button className="button button-outline button-small" type="submit"><Plus size={15} />{t('Buat koleksi')}</button></form>
    <AppTabs label={t('Koleksi tersimpan')} className="collection-tabs" tabs={model.collections.map((collection: string) => ({
      value: collection,
      label: <><span className="collection-name" title={t(collection)}>{t(collection)}</span>
        <span className="following-count">{(model.savedCollections[collection] || []).length}</span></>,
    }))} value={model.selectedCollection} onChange={model.setSelectedCollection}>
    <PageContentLoading kind="saved">{posts.length ? <div className="post-list">{posts.map((post: Post) => <div key={post.id}><PostCard post={post} usersById={model.usersById} followedIds={model.followedIds} onFollowAuthor={model.toggleFollow} onLike={model.toggleLike} onBookmark={model.toggleBookmark} onRepost={model.toggleRepost} onOpen={model.goToPost} onReply={model.goToPost} onVote={model.votePoll} onHide={model.hidePost} onEdit={model.editPost} onDelete={model.deletePost} onMuteAuthor={model.muteAuthor} onBlockAuthor={model.blockAuthor} onQuote={model.quotePost} onShare={model.setSharedStoryId} onToast={model.setToast} /><div className="save-to-collection"><span>{t('Tambah ke koleksi')}</span>{model.collections.filter((name: string) => name !== model.selectedCollection).map((name: string) => <button key={name} onClick={() => model.addToCollection(post.id, name)}><BookmarkPlus size={14} />{t(name)}</button>)}</div></div>)}</div> : <EmptyState Icon={Bookmark} title={t('Belum ada yang disimpan')} copy={t('Tekan ikon simpan di cerita mana pun. Cerita itu akan menunggumu di sini.')} />}
    </PageContentLoading></AppTabs>
  </>
}

function ProfilePage({ model }: { model: Model }) {
  const t = useT()
  const { username } = useParams()
  const navigate = useNavigate()
  const foundUser = username ? users.find((user) => user.username === username) : model.currentUser
  const profileUser = foundUser?.id === currentUserId ? model.currentUser : foundUser
  if (!profileUser) return <EmptyState Icon={UserRound} title={t('Profil tidak ditemukan')} copy={t('Akun yang kamu cari mungkin sudah tidak tersedia.')} />
  if (model.blockedIds.includes(profileUser.id)) return <EmptyState Icon={Ban} title={t('Akun ini kamu blokir')} copy={t('Ceritanya disembunyikan dari pengalaman Unsaid di perangkat ini.')} action={<button className="button button-outline button-small" onClick={() => model.unblockAuthor(profileUser.id)}>{t('Buka blokir')}</button>} />
  const isMine = profileUser.id === currentUserId
  const userPosts = model.posts.filter((post: Post) => post.userId === profileUser.id)
  const filtered = model.profileTab === 'Suka'
    ? (isMine ? model.posts.filter((p: Post) => p.liked && !model.blockedIds.includes(p.userId)) : [])
    : model.profileTab === 'Balasan' ? userPosts.filter((post: Post) => post.replies.length > 0) : model.profileTab === 'Media' ? userPosts.filter((post: Post) => post.media) : userPosts
  return <>
    <div className="profile-header-actions"><Avatar user={profileUser} size="lg" className="profile-avatar" /><div className="profile-buttons">{isMine ? <><button className="button button-outline button-small" onClick={() => model.setProfileModalOpen(true)}>{t('Edit profil')}</button><Link className="icon-button quiet profile-more" to="/settings" aria-label={t('Pengaturan')}><Settings2 size={19} /></Link></> : <><button className={'button button-small ' + (model.followedIds.includes(profileUser.id) ? 'button-following' : 'button-primary')} onClick={() => model.toggleFollow(profileUser.id)}>{model.followedIds.includes(profileUser.id) ? t('Mengikuti') : t('Ikuti')}</button><button className="button button-outline button-small profile-message-button" onClick={() => { model.startConversation(profileUser.id); navigate('/messages') }}><MessageCircle size={16} />{t('Kirim pesan')}</button></>}</div></div>
    <div className="profile-info"><h1>{profileUser.name}{profileUser.verified && <span className="verified"><Check size={10} strokeWidth={3} /></span>}</h1><span className="profile-handle">@{profileUser.username}</span><p>{profileUser.id === currentUserId ? model.profileEdit.bio : profileUser.bio}</p><div className="profile-meta"><span><CalendarDays size={14} />{t('Bergabung Oktober 2025')}</span><span><MapPinIcon />Indonesia</span></div><div className="profile-follow-stats"><button onClick={() => model.setToast(t('Daftar pengikut siap ditampilkan di versi berikutnya'))}><strong>{formatCount(246)}</strong> {t('mengikuti')}</button><button onClick={() => model.setToast(t('Daftar pengikut siap ditampilkan di versi berikutnya'))}><strong>{formatCount(831)}</strong> {t('pengikut')}</button></div></div>
    {profileUser.interests?.length > 0 && <section className="profile-interests" aria-label={t('Minat')}>
      <h2>{t('Minat')}</h2>
      <div className="profile-interest-list">{profileUser.interests.map((interest: string) => <span className="profile-interest-chip" key={interest}>{interest}</span>)}</div>
    </section>}
    <AppTabs label={t('Konten profil')} tabs={['Postingan', 'Balasan', 'Media', 'Suka']}
      value={model.profileTab} onChange={model.setProfileTab}>
    <PageContentLoading kind="profile">{model.profileTab === 'Suka' && !filtered.length ? <EmptyState Icon={Heart} title={t('Belum ada cerita yang disukai')} copy={t('Cerita yang kamu suka akan muncul di sini.')} /> : filtered.length ? <div className="post-list">{filtered.map((post: Post) => <PostCard key={post.id} post={post} usersById={model.usersById} followedIds={model.followedIds} onFollowAuthor={model.toggleFollow} onLike={model.toggleLike} onBookmark={model.toggleBookmark} onRepost={model.toggleRepost} onOpen={model.goToPost} onReply={model.goToPost} onVote={model.votePoll} onHide={model.hidePost} onEdit={model.editPost} onDelete={model.deletePost} onMuteAuthor={model.muteAuthor} onBlockAuthor={model.blockAuthor} onQuote={model.quotePost} onShare={model.setSharedStoryId} onToast={model.setToast} />)}</div> : <EmptyState Icon={isMine ? PenLine : MessageCircle} title={isMine ? t('Belum ada cerita di bagian ini') : t('Belum ada cerita')} copy={isMine ? t('Bagikan satu hal kecil yang sedang kamu pikirkan.') : t('Saat ada cerita baru, kamu akan menemukannya di sini.')} action={isMine ? <button className="button button-primary button-small" onClick={() => model.openComposer()}>{t('Tulis cerita')}</button> : undefined} />}
    </PageContentLoading></AppTabs>
  </>
}

function SettingsPage({ model }: { model: Model }) {
  const t = useT()
  const [activeCategory, setActiveCategory] = useState('preferensi')
  const categories = [
    { id: 'preferensi', label: t('Preferensi'), hint: t('Tampilan dan bahasa'), Icon: Settings2 },
    { id: 'privasi', label: t('Akun & privasi'), hint: t('Kontrol dan keamanan'), Icon: ShieldCheck },
    { id: 'penyimpanan', label: t('Penyimpanan'), hint: t('Draft dan data lokal'), Icon: FileText },
    { id: 'bantuan', label: t('Bantuan'), hint: t('Aplikasi dan dukungan'), Icon: CircleHelp },
  ]
  const resetDemoData = () => {
    if (!window.confirm(t('Hapus semua perubahan lokal dan kembalikan Unsaid ke data contoh?'))) return
    Object.keys(localStorage).filter(key => key.startsWith('unsaid:')).forEach(key => localStorage.removeItem(key))
    indexedDB.deleteDatabase('unsaid-chat')
    window.location.reload()
  }
  return <>
    <PageHeader title={t('Pengaturan')} />
    <div className="settings-layout">
      <nav className="settings-nav" aria-label={t('Kategori pengaturan')}>
        <span className="settings-nav-label">{t('Pengaturan')}</span>
        {categories.map(({ id, label, hint, Icon }) => <button key={id} type="button"
          className={'settings-nav-item ' + (activeCategory === id ? 'settings-nav-item-active' : '')}
          aria-current={activeCategory === id ? 'page' : undefined} onClick={() => setActiveCategory(id)}>
          <Icon size={18} /><span><strong>{label}</strong><small>{hint}</small></span><ChevronRight size={16} />
        </button>)}
      </nav>
      <div className="settings-main">
        <div className="settings-panels" data-active={activeCategory}>
          <section className="settings-panel" data-category="preferensi">
            <SettingsGroup title={t('Tampilan')} description={t('Pilih suasana yang paling nyaman untuk membaca.')}>
              <div className="reading-settings">
                <h4>{t('Ukuran teks cerita')}</h4>
                <ChoiceBar label={t('Ukuran teks cerita')} choices={['Standar', 'Besar', 'Ekstra', 'Custom']}
                  value={model.readingSize} onChange={model.setReadingSize} />
                {model.readingSize === 'Custom' && <div className="reading-custom-control">
                  <div className="reading-custom-heading"><span>{t('Ukuran khusus')}</span><output>{model.readingCustomSize} px</output></div>
                  <Slider className="reading-font-slider" aria-label={t('Ukuran teks khusus')}
                    min={14} max={28} step={1} value={model.readingCustomSize}
                    onValueChange={model.setReadingCustomSize} />
                  <div className="reading-custom-range" aria-hidden="true"><span>14 px</span><span>28 px</span></div>
                </div>}
                <p className="reading-sample">Kadang pengen ke coffee shop sendirian. Cuma pengen duduk aja.</p>
              </div>
              <fieldset className="primary-palette">
                <legend>{t('Warna utama')}</legend>
                <SegmentedControl className="settings-palette-segment" aria-label={t('Warna utama')}
                  items={primaryColors.map(color => ({ value: color.id, label: <span className="palette-choice" title={t(color.label)} aria-label={t(color.label)}><i style={{ backgroundColor: color.solid }} />{model.primaryColor === color.id && <Check size={12} />}</span> }))}
                  value={model.primaryColor} onValueChange={model.setPrimaryColor} />
              </fieldset>
            </SettingsGroup>
            <SettingsGroup title={t('Bahasa')} description={t('Pilih bahasa untuk menu dan navigasi Unsaid.')}>
              <div className="settings-language-row"><span className="settings-row-icon"><MessageCircle size={18} /></span><span className="settings-row-copy"><strong>{t('Bahasa antarmuka')}</strong><small>{t('Bahasa pilihanmu tersimpan di perangkat ini.')}</small></span><LanguageDropdown /></div>
            </SettingsGroup>
          </section>

          <section className="settings-panel" data-category="privasi">
            <SettingsGroup title={t('Akun & privasi')} description={t('Kendalikan bagaimana kamu hadir dan berinteraksi.')}>
              <SettingsRow icon={<ShieldCheck size={18} />} title={t('Privasi dan keamanan')} description={t('Kontrol akun, blokir, dan siapa yang bisa membalas.')} onClick={() => model.setToast(t('Pengaturan privasi akun demo tersedia secara lokal.'))} />
              <SettingsRow icon={<Bell size={18} />} title={t('Notifikasi')} description={t('Atur jenis aktivitas yang ingin kamu lihat.')} onClick={() => model.setToast(t('Preferensi notifikasi tersimpan untuk akun demo.'))} />
            </SettingsGroup>
            {(model.mutedIds.length > 0 || model.blockedIds.length > 0) && <section className="settings-group moderation-group"><div className="settings-group-heading"><div><h3>{t('Akun yang dikelola')}</h3><p>{t('Ubah daftar senyap atau blokir di perangkat ini.')}</p></div></div><div className="moderation-list">
              {model.mutedIds.map((id: string) => <ModerationRow key={'muted-' + id} user={model.usersById[id]} label={t('Disenyapkan')} onRestore={() => model.unmuteAuthor(id)} />)}
              {model.blockedIds.map((id: string) => <ModerationRow key={'blocked-' + id} user={model.usersById[id]} label={t('Diblokir')} onRestore={() => model.unblockAuthor(id)} />)}
            </div></section>}
          </section>

          <section className="settings-panel" data-category="penyimpanan">
            <SettingsGroup title={t('Data lokal')} description={t('Data mock disimpan di browser ini dan tidak dikirim ke server.')}>
              <SettingsRow icon={<FileText size={18} />} title={t('Draft cerita')} description={model.drafts.length + t(' draft tersimpan')} to="/drafts" />
              <SettingsRow icon={<Trash2 size={18} />} title={t('Hapus data demo')} description={t('Reset aktivitas dan cerita lokal ke data awal.')} destructive onClick={resetDemoData} />
            </SettingsGroup>
          </section>

          <section className="settings-panel" data-category="bantuan">
            <SettingsGroup title={t('Aplikasi & bantuan')} description={t('Info aplikasi dan cara mendapatkan bantuan.')}>
              <SettingsRow icon={<Plus size={18} />} title={t('Pasang aplikasi')} description={model.installAvailable ? t('Tambahkan Unsaid ke perangkatmu.') : t('Pasang Unsaid di layar utama untuk akses cepat.')} onClick={model.installApp} />
              <SettingsRow icon={<CircleHelp size={18} />} title={t('Pusat bantuan')} description={t('Pedoman komunitas dan cara menggunakan Unsaid.')} onClick={() => model.setToast(t('Pedoman komunitas: berbagi dengan jujur, merespons dengan hormat.'))} />
            </SettingsGroup>
            <div className="settings-bottom"><Wordmark compact /><span>Unsaid 1.0 · LangitKode.id Studio</span><Link to="/welcome"><LogOut size={14} />{t('Keluar akun demo')}</Link></div>
          </section>
        </div>
      </div>
    </div>
  </>
}
function SettingsGroup({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return <section className="settings-group"><div className="settings-group-heading"><div><h3>{title}</h3><p>{description}</p></div></div><div className="settings-group-body">{children}</div></section>
}

function SettingsRow({ icon, title, description, onClick, to, destructive = false }: { icon: ReactNode; title: string; description: string; onClick?: () => void; to?: string; destructive?: boolean }) {
  const content = <><span className={'settings-row-icon ' + (destructive ? 'settings-danger' : '')}>{icon}</span><span className="settings-row-copy"><strong>{title}</strong><small>{description}</small></span><ChevronRight size={16} /></>
  return to ? <Link to={to} className={'settings-row ' + (destructive ? 'settings-row-danger' : '')}>{content}</Link> : <button className={'settings-row ' + (destructive ? 'settings-row-danger' : '')} onClick={onClick}>{content}</button>
}

function ModerationRow({ user, label, onRestore }: { user?: User; label: string; onRestore: () => void }) {
  const t = useT()
  if (!user) return null
  return <div className="moderation-row"><Avatar user={user} size="sm" /><span><strong>{user.name}</strong><small>@{user.username} · {label}</small></span><button className="button button-outline button-small" onClick={onRestore}>{t('Pulihkan')}</button></div>
}

function DraftsPage({ model }: { model: Model }) {
  const t = useT()
  const timeLabel = useTimeLabel()
  return <><PageHeader title={t('Draft')} action={<button className="button button-primary button-small" onClick={() => model.openComposer()}><Plus size={15} />{t('Tulis')}</button>} /><p className="page-intro">{t('Cerita yang belum siap dibagikan. Draft hanya tersimpan di perangkat ini.')}</p><PageContentLoading kind="drafts">
    {model.drafts.length ? <div className="draft-list">{model.drafts.map((draft: Draft) => <article className="draft-card" key={draft.id}><div><span className="draft-time"><Clock3 size={13} />{timeLabel(draft.createdAt)}</span><p>{draft.content || getTrack(draft.musicId)?.title}</p></div><div className="draft-actions"><button className="button button-outline button-small" onClick={() => { model.openComposer(draft.content); model.setComposeTrackId(draft.musicId || ''); model.removeDraft(draft.id) }}><PenLine size={14} />{t('Lanjutkan')}</button><button className="icon-button quiet" aria-label={t('Hapus draft')} onClick={() => model.removeDraft(draft.id)}><Trash2 size={16} /></button></div></article>)}</div> : <EmptyState Icon={FileText} title={t('Belum ada draft')} copy={t('Simpan cerita yang belum siap dibagikan. Kamu bisa melanjutkannya kapan saja.')} />}
    </PageContentLoading>
  </>
}

function PostPage({ model }: { model: Model }) {
  const t = useT()
  const { postId = '' } = useParams()
  const post: Post | undefined = model.posts.find((item: Post) => item.id === postId)
  if (!post) return <EmptyState Icon={MessageCircle} title={t('Cerita tidak ditemukan')}
    copy={t('Postingan ini mungkin sudah dihapus atau tidak tersedia.')}
    action={<Link className="button button-outline button-small" to="/home">{t('Kembali ke beranda')}</Link>} />
  const views = getThreadViews(post)
  return <>
    <div className="thread-back"><Link to="/home" className="thread-back-button" aria-label={t('Kembali')}><ArrowLeft size={22} /></Link><div className="thread-title"><strong>{t('Cerita')}</strong><small>{views.toLocaleString()} {t('tayangan')}</small></div><button className="thread-head-action" aria-label={t('Aktivitas cerita')} onClick={() => model.setToast(t('Notifikasi thread diaktifkan'))}><Bell size={21} /></button><button className="thread-head-action" aria-label={t('Opsi cerita')} onClick={() => model.setToast(t('Opsi thread'))}><Ellipsis size={22} /></button></div>
    <PageContentLoading kind="thread"><PostCard post={post} usersById={model.usersById} followedIds={model.followedIds} onFollowAuthor={model.toggleFollow} onLike={model.toggleLike} onBookmark={model.toggleBookmark}
      onRepost={model.toggleRepost} onOpen={model.goToPost} onReply={() => document.getElementById('reply-box')?.focus()}
      onVote={model.votePoll} onHide={model.hidePost} onEdit={model.editPost} onDelete={model.deletePost}
      onMuteAuthor={model.muteAuthor} onBlockAuthor={model.blockAuthor} onQuote={model.quotePost} onShare={model.setSharedStoryId} onToast={model.setToast} />
    <ThreadReplies key={post.id} post={post} currentUser={model.currentUser} usersById={model.usersById}
      onSubmit={(text, parentId) => model.addReply(post.id, text, parentId)} /></PageContentLoading>
  </>
}

function getThreadViews(post: Post) {
  const seed = [...post.id].reduce((total, char) => total + char.charCodeAt(0), 0)
  return 919 + ((seed * 37 + post.likes * 19 + post.replyCount * 53) % 9081)
}

function Composer({ model }: { model: Model }) {
  const t = useT()
  const [musicOpen, setMusicOpen] = useState(false)
  const track = getTrack(model.composeTrackId)
  const communityOptions = [
    { value: 'no-community', label: t('Tanpa komunitas') },
    ...model.communities.map((community: Community) => ({ value: community.id, label: community.name })),
  ]
  const selectedCommunity = communityOptions.find(option => option.value === (model.composeCommunityId || 'no-community')) ?? communityOptions[0]
  const communityMenuItems = communityOptions.map(option => ({
    label: <span className="composer-community-option">{option.label}{selectedCommunity.value === option.value && <Check size={15} />}</span>,
    onSelect: () => model.setComposeCommunityId(option.value === 'no-community' ? '' : option.value),
  }))

  const uploadImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) { model.setToast(t('Pilih file gambar')); return }
    if (file.size > 4 * 1024 * 1024) { model.setToast(t('Ukuran gambar maksimal 4 MB')); return }
    const reader = new FileReader()
    reader.onload = () => {
      const image = new Image()
      image.onload = () => {
        const scale = Math.min(1, 1500 / Math.max(image.naturalWidth, image.naturalHeight))
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
        const context = canvas.getContext('2d')
        if (!context) { model.setComposeMedia(String(reader.result || '')); return }
        context.drawImage(image, 0, 0, canvas.width, canvas.height)
        model.setComposeMedia(canvas.toDataURL('image/jpeg', .78))
      }
      image.onerror = () => model.setToast(t('Gambar tidak bisa dibaca'))
      image.src = String(reader.result || '')
    }
    reader.readAsDataURL(file)
  }
  return <motion.section initial={{ y: model.calm ? 0 : 24 }} animate={{ y: 0 }}
    exit={{ y: model.calm ? 0 : 16 }}
    transition={model.calm ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 35 }}
    className="composer-modal" role="dialog" aria-modal="true" aria-labelledby="composer-title">
    <SwipeDismissGrip label={t('Tarik ke bawah untuk menutup')} onDismiss={() => model.setComposeOpen(false)} />
    <header className="modal-header composer-header"><button className="composer-cancel" onClick={() => model.setComposeOpen(false)}>{t('Batal')}</button><h2 id="composer-title">{model.editingPostId ? t('Edit cerita') : t('Cerita baru')}</h2><div className="compose-header-actions"><button className="icon-button quiet composer-draft-icon" onClick={model.saveDraft} aria-label={t('Simpan draft')} title={t('Simpan draft')}><FileText size={20} /></button><button className="icon-button quiet composer-more-icon" onClick={model.saveDraft} aria-label={t('Opsi cerita')}><Ellipsis size={22} /></button></div></header>
    <div className="composer-main"><div className="composer-author-row"><Avatar user={model.currentUser} /><div className="composer-author-meta"><strong>{model.currentUser.name}</strong><span className="composer-community-picker"><ChevronRight size={15} /><GlisseMenu className="composer-community-menu" aria-label={t('Pilih komunitas')} icon={<span className="composer-community-trigger">{selectedCommunity.label}<ChevronDown size={15} /></span>} items={communityMenuItems} /></span></div></div><div className="composer-input-wrap"><label className="sr-only" htmlFor="composer-content">{t('Tulis cerita')}</label><textarea autoFocus id="composer-content" value={model.composeText} onChange={(event) => model.setComposeText(event.target.value)} maxLength={1000} placeholder={t('Apa yang sedang ada di pikiranmu?')} rows={6} />
      <div className="composer-reference-tools"><label className="tool-button" title={t('Tambahkan gambar')}><ImagePlus size={21} /><input type="file" accept="image/*" onChange={uploadImage} /></label><button className={'tool-button ' + (track ? 'tool-active' : '')} aria-label={t('Tambahkan lagu')} title={t('Tambahkan lagu')} onClick={() => setMusicOpen(true)}><Music2 size={21} /></button><button className={'tool-button ' + (model.composePoll ? 'tool-active' : '')} title={t('Tambahkan polling')} onClick={() => model.setComposePoll((value: boolean) => !value)}><BarChart3 size={20} /></button><button className="tool-button" title={t('Emoji')} onClick={() => model.setComposeText((value: string) => value + ' 🙂')}><Smile size={20} /></button><SegmentedControl className="composer-privacy-segment" aria-label={t('Mode privasi postingan')} items={[{ value: 'public', label: <span aria-label={t('Bagikan sebagai anonim')}><Eye size={18} /></span> }, { value: 'anonymous', label: <span aria-label={t('Anonim aktif')}><EyeOff size={18} /></span> }]} value={model.composeAnonymous ? 'anonymous' : 'public'} onValueChange={value => model.setComposeAnonymous(value === 'anonymous')} /></div>
      {model.composeMedia && <div className="compose-image-preview"><img src={model.composeMedia} alt={t('Pratinjau lampiran')} /><button className="image-remove" onClick={() => model.setComposeMedia('')} aria-label={t('Hapus gambar')}><X size={15} /></button></div>}
      {model.composePoll && <div className="compose-poll"><input value={model.pollQuestion} onChange={(event) => model.setPollQuestion(event.target.value)} placeholder={t('Tulis pertanyaan polling')} />{model.pollOptions.map((option: string, index: number) => <div key={index} className="poll-input-row"><input value={option} onChange={(event) => model.setPollOptions((old: string[]) => old.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} placeholder={t('Pilihan ') + (index + 1)} />{model.pollOptions.length > 2 && <button className="icon-button quiet" onClick={() => model.setPollOptions((old: string[]) => old.filter((_, itemIndex) => index !== itemIndex))} aria-label={t('Hapus pilihan')}><X size={14} /></button>}</div>)}{model.pollOptions.length < 4 && <button className="text-button" onClick={() => model.setPollOptions((old: string[]) => [...old, ''])}><Plus size={14} />{t('Tambah pilihan')}</button>}</div>}
      {track && <div className="compose-music">
        <PostMusic track={track} />
        <button type="button" className="icon-button quiet" onClick={() => model.setComposeTrackId('')}
          aria-label={t('Hapus lagu')}><X size={16} /></button>
      </div>}
      {musicOpen && <MusicPicker selected={model.composeTrackId} onChoose={model.setComposeTrackId}
        onClose={() => setMusicOpen(false)} />}
      <div className="composer-footer"><button className="icon-button quiet composer-post-options" aria-label={t('Opsi postingan')} title={t('Opsi postingan')} onClick={() => model.setToast(t('Pengaturan postingan'))}><Settings2 size={19} /></button><span className="char-count">{model.composeText.length}/1000</span><button className="button button-primary" onClick={model.submitPost} disabled={!model.composeText.trim() && !model.composeMedia && !model.composePoll && !track}>{model.editingPostId ? t('Simpan perubahan') : t('Bagikan cerita')}</button></div>
    </div></div>
  </motion.section>
}

function ProfileEditor({ model }: { model: Model }) {
  const t = useT()
  const interests = model.currentUser.interests ?? []
  return <form className="profile-editor" role="dialog" aria-modal="true" aria-labelledby="profile-editor-title" onSubmit={model.updateProfile}>
    <SwipeDismissGrip label={t('Tarik ke bawah untuk menutup')} onDismiss={() => model.setProfileModalOpen(false)} />
    <header className="modal-header profile-editor-header">
      <button type="button" className="profile-editor-cancel" onClick={() => model.setProfileModalOpen(false)}>{t('Batal')}</button>
      <h2 id="profile-editor-title">{t('Edit profil')}</h2>
      <button className="profile-editor-done" type="submit">{t('Simpan')}</button>
    </header>
    <div className="profile-edit-scroll">
      <div className="profile-edit-card">
        <div className="profile-edit-row profile-edit-name-row">
          <label className="profile-edit-field">{t('Nama')}<input autoComplete="name" maxLength={60} value={model.profileEdit.name} onChange={(event) => model.setProfileEdit((old: ProfileEdit) => ({ ...old, name: event.target.value }))} required /></label>
          <Avatar user={model.currentUser} size="md" />
        </div>
        <label className="profile-edit-row profile-edit-field">{t('Username')}<span className="profile-username-input"><span aria-hidden="true">@</span><input autoComplete="username" maxLength={30} pattern="[A-Za-z0-9._]+" value={model.profileEdit.username} onChange={(event) => model.setProfileEdit((old: ProfileEdit) => ({ ...old, username: event.target.value.replace(/^@/, '') }))} required /></span></label>
        <label className="profile-edit-row profile-edit-field">Bio<textarea rows={3} maxLength={160} value={model.profileEdit.bio} onChange={(event) => model.setProfileEdit((old: ProfileEdit) => ({ ...old, bio: event.target.value }))} /><small>{t('Bio kamu bisa memuat hingga 160 karakter.')}</small></label>
        <section className="profile-edit-row profile-edit-interests" aria-label={t('Minat')}>
          <strong>{t('Minat')}</strong>
          {interests.length ? <div>{interests.map((interest: string) => <span key={interest}>{interest}</span>)}</div> : <p>{t('Topik yang kamu ikuti akan muncul di sini.')}</p>}
        </section>
      </div>
    </div>
  </form>
}

function CreateCommunityV1({ onClose, onCreate }: {
  onClose: () => void
  onCreate: (name: string, description: string, icon: string, color: string, cover: string) => string | undefined
}) {
  const t = useT()
  const dialog = useRef<HTMLDialogElement>(null)
  const nameInput = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [icon, setIcon] = useState('message')
  const [color, setColor] = useState('coral')
  const [cover, setCover] = useState('motif-orbit')
  const [appearance, setAppearance] = useState('Ikon')
  const [nameError, setNameError] = useState('')
  const PreviewIcon = communityIcons[icon]
  const ready = Boolean(name.trim() && description.trim())

  useEffect(() => {
    const sheet = dialog.current
    if (!sheet) return
    sheet.showModal()
    return () => sheet.close()
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!ready) return
    const error = onCreate(name, description, icon, color, cover)
    if (error) {
      setNameError(error)
      nameInput.current?.focus()
      return
    }
    onClose()
  }

  return <dialog
    className="community-create-dialog"
    ref={dialog}
    aria-labelledby="community-create-title"
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}
  >
    <form className="create-community-modal community-create-v1" onSubmit={submit}>
      <SwipeDismissGrip label={t('Tarik ke bawah untuk menutup')} onDismiss={onClose} />
      <header className="modal-header community-create-header">
        <button type="button" className="icon-button quiet" onClick={onClose} aria-label={t('Batal')}>
          <X size={20} />
        </button>
        <h2 id="community-create-title">{t('Buat ruang')}</h2>
      </header>
      <div className="create-community-body">
        <div className="community-create-fields">
          <label className="community-field">
            {t('Nama ruang')}
            <input
              ref={nameInput}
              value={name}
              onChange={event => { setName(event.target.value); setNameError('') }}
              placeholder={t('Misalnya: Hidup di Kota')}
              maxLength={40}
              autoComplete="off"
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? 'community-name-error' : undefined}
              required
            />
          </label>
          {nameError && <p id="community-name-error" className="community-field-error" role="alert">{nameError}</p>}
          <label className="community-field">
            <span className="community-field-heading">
              {t('Deskripsi')}
              <span aria-hidden="true">{description.length}/180</span>
            </span>
            <textarea
              value={description}
              onChange={event => setDescription(event.target.value)}
              placeholder={t('Apa yang ingin dibicarakan di sini?')}
              maxLength={180}
              rows={3}
              required
            />
          </label>
        </div>
        <section className="community-appearance" aria-labelledby="community-preview-title">
          <h3 id="community-preview-title">{t('Pratinjau')}</h3>
          <div className="community-create-preview community-card">
            <div className={'community-cover cover-color-' + color + ' ' + cover}>
              <span className="cover-symbol"><PreviewIcon size={21} strokeWidth={1.8} /></span>
              <span className="cover-title">{name.trim() || t('Nama ruangmu')}</span>
            </div>
            {description.trim() && <p className="community-preview-description">{description.trim()}</p>}
          </div>
          <CommunityAppearancePicker
            icon={icon}
            color={color}
            cover={cover}
            appearance={appearance}
            onAppearanceChange={setAppearance}
            onIconChange={setIcon}
            onColorChange={setColor}
            onCoverChange={setCover}
          />       </section>
      </div>
      <footer className="community-create-footer">
        <button className="button button-primary" type="submit" disabled={!ready}>{t('Buat ruang')}</button>
      </footer>
    </form>
  </dialog>
}

/** New grouped, profile-editor-style community creation sheet. Keep V1 above for quick rollback. */
function CreateCommunityV2({ onClose, onCreate }: {
  onClose: () => void
  onCreate: (name: string, description: string, icon: string, color: string, cover: string) => string | undefined
}) {
  const t = useT()
  const dialog = useRef<HTMLDialogElement>(null)
  const nameInput = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [icon, setIcon] = useState('message')
  const [color, setColor] = useState('coral')
  const [cover, setCover] = useState('motif-orbit')
  const [nameError, setNameError] = useState('')
  const PreviewIcon = communityIcons[icon]
  const ready = Boolean(name.trim() && description.trim())

  useEffect(() => {
    const sheet = dialog.current
    if (!sheet) return
    sheet.showModal()
    return () => sheet.close()
  }, [])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!ready) return
    const error = onCreate(name, description, icon, color, cover)
    if (error) {
      setNameError(error)
      nameInput.current?.focus()
      return
    }
    onClose()
  }

  return <dialog
    className="community-create-dialog community-create-dialog-v2"
    ref={dialog}
    aria-labelledby="community-create-v2-title"
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}
  >
    <form className="create-community-modal community-create-v2" onSubmit={submit}>
      <SwipeDismissGrip label={t('Tarik ke bawah untuk menutup')} onDismiss={onClose} />
      <header className="modal-header community-create-header community-create-v2-header">
        <button type="button" className="community-v2-cancel" onClick={onClose}>{t('Batal')}</button>
        <h2 id="community-create-v2-title">{t('Buat ruang')}</h2>
        <button className="button button-primary button-small community-v2-submit" type="submit" disabled={!ready}>{t('Buat')}</button>
      </header>
      <div className="create-community-body community-v2-body">
        <section className="community-v2-fields" aria-label={t('Informasi ruang')}>
          <label className="community-v2-field community-v2-name">
            <span>{t('Nama ruang')}</span>
            <input
              ref={nameInput}
              value={name}
              onChange={event => { setName(event.target.value); setNameError('') }}
              placeholder={t('Misalnya: Hidup di Kota')}
              maxLength={40}
              autoComplete="off"
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? 'community-name-error-v2' : undefined}
              required
            />
            <small>{name.length}/40</small>
          </label>
          {nameError && <p id="community-name-error-v2" className="community-field-error" role="alert">{nameError}</p>}
          <label className="community-v2-field community-v2-description">
            <span>{t('Deskripsi')}</span>
            <textarea
              value={description}
              onChange={event => setDescription(event.target.value)}
              placeholder={t('Apa yang ingin dibicarakan di sini?')}
              maxLength={180}
              rows={3}
              required
            />
            <small>{description.length}/180</small>
          </label>
        </section>

        <section className="community-v2-preview-section" aria-labelledby="community-preview-v2-heading">
          <div className="community-v2-section-heading">
            <h3 id="community-preview-v2-heading">{t('Pratinjau')}</h3>
            <span>{t('Tampilan ruangmu')}</span>
          </div>
          <div className="community-v2-preview community-card">
            <div className={'community-cover cover-color-' + color + ' ' + cover}>
              <span className="cover-symbol"><PreviewIcon size={21} strokeWidth={1.8} /></span>
              <span className="cover-title">{name.trim() || t('Nama ruangmu')}</span>
            </div>
            <p className="community-preview-description">{description.trim() || t('Deskripsi ruangmu akan tampil di sini.')}</p>
          </div>
        </section>

        <section className="community-v2-appearance" aria-labelledby="community-v2-appearance-title">
          <div className="community-v2-section-heading">
            <h3 id="community-v2-appearance-title">{t('Tampilan ruang')}</h3>
            <span>{t('Pilih ikon, warna, dan motif')}</span>
          </div>
          <div className="community-v2-settings-card">
            <section className="community-v2-setting-block" aria-labelledby="community-v2-icon-title">
              <h4 id="community-v2-icon-title">{t('Ikon')}</h4>
              <fieldset className="community-choice community-icon-options community-v2-icon-options">
                <legend className="sr-only">{t('Ikon')}</legend>
                {communityIconChoices.map(({ id, label, Icon }) => <label key={id}>
                  <input className="sr-only" type="radio" name="community-icon-v2" value={id} checked={icon === id} onChange={() => setIcon(id)} />
                  <Icon size={20} aria-hidden="true" />
                  <span>{t(label)}</span>
                </label>)}
              </fieldset>
            </section>
            <section className="community-v2-setting-block" aria-labelledby="community-v2-color-title">
              <h4 id="community-v2-color-title">{t('Warna tema')}</h4>
              <fieldset className="community-choice community-color-options community-v2-color-options">
                <legend className="sr-only">{t('Warna tema')}</legend>
                {communityColorChoices.map(choice => <label key={choice.id}>
                  <input className="sr-only" type="radio" name="community-color-v2" value={choice.id} checked={color === choice.id} onChange={() => setColor(choice.id)} />
                  <span className="community-swatch" style={{ backgroundColor: choice.color }} aria-hidden="true">{color === choice.id && <Check size={15} />}</span>
                  <span>{t(choice.label)}</span>
                </label>)}
              </fieldset>
            </section>
            <section className="community-v2-setting-block" aria-labelledby="community-v2-pattern-title">
              <h4 id="community-v2-pattern-title">{t('Motif latar')}</h4>
              <fieldset className="community-choice community-motif-options community-v2-motif-options">
                <legend className="sr-only">{t('Motif latar')}</legend>
                {communityMotifChoices.map(choice => <label key={choice.id}>
                  <input className="sr-only" type="radio" name="community-motif-v2" value={choice.id} checked={cover === choice.id} onChange={() => setCover(choice.id)} />
                  <span className={'community-cover cover-color-' + color + ' ' + choice.id} aria-hidden="true" />
                  <span>{t(choice.label)}</span>
                </label>)}
              </fieldset>
            </section>
          </div>
        </section>
      </div>
    </form>
  </dialog>
}


function CommunityAppearancePicker({ icon, color, cover, appearance, onAppearanceChange, onIconChange, onColorChange, onCoverChange }: {
  icon: string
  color: string
  cover: string
  appearance: string
  onAppearanceChange: (value: string) => void
  onIconChange: (value: string) => void
  onColorChange: (value: string) => void
  onCoverChange: (value: string) => void
}) {
  const t = useT()
  return <AppTabs label={t('Tampilan')} tabs={['Ikon', 'Warna tema', 'Motif latar']} value={appearance} onChange={onAppearanceChange}>
    {appearance === 'Ikon' && <fieldset className="community-choice community-selector-grid">
      <legend className="sr-only">{t('Ikon')}</legend>
      {communityIconChoices.map(({ id, label, Icon }) => <label className="community-selector-option" key={id}>
        <input className="sr-only" type="radio" name="community-icon" value={id} checked={icon === id} onChange={() => onIconChange(id)} />
        <span className="community-selector-swatch community-icon-swatch"><Icon size={17} strokeWidth={1.9} aria-hidden="true" /></span>
        <span className="community-selector-label">{t(label)}</span>
      </label>)}
    </fieldset>}
    {appearance === 'Warna tema' && <fieldset className="community-choice community-selector-grid">
      <legend className="sr-only">{t('Warna tema')}</legend>
      {communityColorChoices.map(choice => <label className="community-selector-option" key={choice.id}>
        <input className="sr-only" type="radio" name="community-color" value={choice.id} checked={color === choice.id} onChange={() => onColorChange(choice.id)} />
        <span className="community-selector-swatch" style={{ backgroundColor: choice.color }} aria-hidden="true" />
        <span className="community-selector-label">{t(choice.label)}</span>
      </label>)}
    </fieldset>}
    {appearance === 'Motif latar' && <fieldset className="community-choice community-motif-options">
      <legend className="sr-only">{t('Motif latar')}</legend>
      {communityMotifChoices.map(choice => <label className="community-motif-choice" key={choice.id}>
        <input className="sr-only" type="radio" name="community-motif" value={choice.id} checked={cover === choice.id} onChange={() => onCoverChange(choice.id)} />
        <span className={'community-cover cover-color-' + color + ' ' + choice.id} aria-hidden="true" />
        <span>{t(choice.label)}</span>
      </label>)}
    </fieldset>}
  </AppTabs>
}

function PersonRow({ user, model }: { user: User; model: Model }) {
  const t = useT()
  return <div className="person-result"><Link to={'/profile/' + user.username}><Avatar user={user} /></Link><Link to={'/profile/' + user.username} className="person-result-copy"><strong>{user.name}</strong><small>@{user.username}</small><span>{user.bio}</span></Link><button className={'button button-small ' + (model.followedIds.includes(user.id) ? 'button-following' : 'button-outline')} onClick={() => model.toggleFollow(user.id)}>{model.followedIds.includes(user.id) ? t('Diikuti') : t('Ikuti')}</button></div>
}

function AuthPage({ mode, model }: { mode: 'signin' | 'signup'; model: Model }) {
  const t = useT()
  const navigate = useNavigate()
  const signup = mode === 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  return <div className="auth-page"><Link to="/" className="auth-brand"><Wordmark /></Link><form className="auth-card" onSubmit={(event) => { event.preventDefault(); if (!email.includes('@') || password.length < 6) { model.setToast(t('Masukkan email yang valid dan kata sandi minimal 6 karakter')); return }; if (signup && name.trim()) model.setProfileEdit((old: ProfileEdit) => ({ ...old, name })); model.setToast(t('Berhasil masuk ke akun demo')); navigate('/home') }}><span className="welcome-kicker">{signup ? t('MULAI DARI SINI') : t('SENANG KAMU KEMBALI')}</span><h1>{signup ? t('Buat ruangmu.') : t('Masuk ke Unsaid.')}</h1><p>{signup ? t('Satu tempat untuk cerita yang ingin kamu bagikan.') : t('Lanjutkan percakapan yang berarti.')}</p>{signup && <label className="form-label">{t('Nama')}<input value={name} onChange={(event) => setName(event.target.value)} placeholder={t('Nama yang ingin ditampilkan')} required /></label>}<label className="form-label">Email<input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@email.com" required /></label><label className="form-label">{t('Kata sandi')}<input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder={t('Minimal 6 karakter')} minLength={6} required /></label><button className="button button-primary full-button" type="submit">{signup ? t('Buat akun') : t('Masuk')}<ChevronRight size={16} /></button><div className="auth-switch">{signup ? t('Sudah punya akun?') : t('Belum punya akun?')} <Link to={signup ? '/signin' : '/signup'}>{signup ? t('Masuk') : t('Daftar')}</Link></div><button type="button" className="demo-auth" onClick={() => navigate('/home')}>{t('Lanjutkan sebagai demo')}</button></form><p className="auth-note">{t('Akun ini berjalan dalam mode demo. Autentikasi belum terhubung ke server.')}</p></div>
}

function formatCount(value: number) {
  if (value < 1000) return String(value)
  return (value / 1000).toFixed(value >= 10000 ? 0 : 1).replace('.0', '') + ' rb'
}

function MapPinIcon() { return <span className="tiny-location">⌖</span> }

export default App
