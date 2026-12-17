import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { Search } from 'lucide-react'
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useNavigationType,
} from 'react-router-dom'
import { primaryColors } from './appearance'
import type { AppModel, ProfileEdit, SavedCollections } from './appModel'
import { orbitIconSvg } from './brand'
import { communities, currentUserId as demoCurrentUserId, users } from './data'
import { LanguageContext, useT } from './language'
import { readStore, writeStore } from './lib/storage'
import { ApiError, apiRequest } from './lib/api'
import { getTrack } from './music'
import { localUnsaidRepository as repo } from './repositories/unsaidRepository'
import type {
  ActivityItem,
  ChatAttachment,
  ChatMessage,
  Community,
  Conversation,
  Draft,
  Post,
  Reply,
  User,
} from './types'
import { DesktopNav } from './components/layout/DesktopNav'
import { RightRail } from './components/layout/RightRail'
import { ApiPageLoader, FeedLoadStage, PageSkeleton } from './components/Loading'
import { ComposerModal } from './components/modals/ComposerModal'
import { ProfileEditorModal } from './components/modals/ProfileEditorModal'
import { EffectsContext, ReaderDock, useMediaQuery } from './components/ReaderControls'
import { SendStoryDialog } from './components/SendStoryDialog'
import { Toast, Wordmark } from './components/ui'
import { WelcomePage } from './components/WelcomePage'

// Pertahankan ekspor Model agar src/components/HomePage.tsx tetap kompatibel tanpa diubah.
export type Model = AppModel

type InstallPromptEvent = Event & {
  prompt?: () => Promise<void>
  userChoice?: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

type MeResponse = {
  user: User
  csrfToken: string
  followedIds: string[]
  mutedIds: string[]
  blockedIds: string[]
  joinedIds: string[]
  collections: string[]
  savedCollections: SavedCollections
}

type FeedResponse = { items: Post[]; users: User[]; nextCursor?: string }
type CommunitiesResponse = { communities: Community[]; joinedIds: string[] }
type SavedResponse = { items: Post[]; users: User[] }
type NotificationsResponse = { items: ActivityItem[]; users: User[] }

const HomePage = lazy(() => import('./components/HomePage'))
const MessagesPage = lazy(() =>
  import('./components/MessagesPage').then(module => ({ default: module.MessagesPage })),
)
const AuthPage = lazy(() => import('./pages/AuthPage'))
const DiscoverPage = lazy(() => import('./pages/DiscoverPage'))
const CommunitiesPage = lazy(() => import('./pages/CommunitiesPage'))
const CommunityPage = lazy(() => import('./pages/CommunityPage'))
const ActivityPage = lazy(() => import('./pages/ActivityPage'))
const SavedPage = lazy(() => import('./pages/SavedPage'))
const ProfilePage = lazy(() => import('./pages/ProfilePage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const DraftsPage = lazy(() => import('./pages/DraftsPage'))
const PostPage = lazy(() => import('./pages/PostPage'))

function App() {
  const [language, setLanguage] = useState<'id' | 'en'>(() =>
    readStore<string>('language', 'id') === 'en' ? 'en' : 'id',
  )

  useLayoutEffect(() => {
    document.documentElement.lang = language
    writeStore('language', language)
  }, [language])

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      <BrowserRouter>
        <AppFrame />
      </BrowserRouter>
    </LanguageContext.Provider>
  )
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
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [readingSize, setReadingSize] = useState<string>(() => readStore('reading-size', 'Standar'))
  const [readingCustomSize, setReadingCustomSize] = useState<number>(() => {
    const saved = Number(readStore('reading-custom-size', 18))
    return Number.isFinite(saved) ? Math.max(14, Math.min(28, saved)) : 18
  })

  useEffect(() => {
    const presetSize = ({ Besar: '1.1875rem', Ekstra: '1.3125rem' } as Record<string, string>)[readingSize]
    document.documentElement.style.setProperty(
      '--story-size',
      readingSize === 'Custom' ? readingCustomSize + 'px' : presetSize || '1.0625rem',
    )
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

  const [posts, setPosts] = useState<Post[]>(() => repo.getPosts())
  const [followedIds, setFollowedIds] = useState<string[]>(() => repo.getFollowedIds())
  const [mutedIds, setMutedIds] = useState<string[]>(() => repo.getMutedIds())
  const [blockedIds, setBlockedIds] = useState<string[]>(() => repo.getBlockedIds())
  const [joinedIds, setJoinedIds] = useState<string[]>(() => repo.getJoinedCommunityIds())
  const [customCommunities, setCustomCommunities] = useState<Community[]>(() => repo.getCustomCommunities())
  const [createCommunityOpen, setCreateCommunityOpen] = useState(false)
  const [activity, setActivity] = useState<ActivityItem[]>(() => repo.getActivity())
  const [conversations, setConversations] = useState<Conversation[]>(() => repo.getConversations())
  const [drafts, setDrafts] = useState<Draft[]>(() => repo.getDrafts())
  const [collections, setCollections] = useState<string[]>(() => repo.getCollections())
  const [savedCollections, setSavedCollections] = useState<SavedCollections>(() => repo.getSavedCollections())
  const [profileEdit, setProfileEdit] = useState<ProfileEdit>(() => repo.getProfileEdit())
  const [authUser, setAuthUser] = useState<User | null>(null)
  const [remoteUsers, setRemoteUsers] = useState<User[]>([])
  const [remoteCommunities, setRemoteCommunities] = useState<Community[]>([])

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
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null)

  const activeUserId = authUser?.id ?? demoCurrentUserId
  const usersById = useMemo(() => {
    const mapped = (authUser ? {} : Object.fromEntries(users.map(user => [user.id, user]))) as Record<string, User>
    for (const user of remoteUsers) mapped[user.id] = user
    mapped[activeUserId] = authUser ?? { ...mapped[activeUserId], ...profileEdit }
    return mapped
  }, [activeUserId, authUser, profileEdit, remoteUsers])

  const allCommunities = useMemo(
    () => authUser ? remoteCommunities : [...communities, ...customCommunities],
    [authUser, customCommunities, remoteCommunities],
  )

  useEffect(() => {
    let active = true
    const refreshAccountData = async () => {
      try {
        const me = await apiRequest<MeResponse>('/me')
        if (!active) return
        sessionStorage.setItem('unsaid:csrf-token', me.csrfToken)
        setAuthUser(me.user)
        setProfileEdit({ name: me.user.name, username: me.user.username, bio: me.user.bio })
        setRemoteUsers([me.user])
        setFollowedIds(me.followedIds)
        setMutedIds(me.mutedIds)
        setBlockedIds(me.blockedIds)
        setJoinedIds(me.joinedIds)
        setCollections(me.collections)
        setSavedCollections(me.savedCollections)

        const [feed, communityData, suggestions, saved, notifications] = await Promise.all([
          apiRequest<FeedResponse>('/feed?limit=50'),
          apiRequest<CommunitiesResponse>('/communities'),
          apiRequest<User[]>('/users/suggestions'),
          apiRequest<SavedResponse>('/saved'),
          apiRequest<NotificationsResponse>('/notifications'),
        ])
        if (!active) return
        setPosts([...new Map([...feed.items, ...saved.items].map(post => [post.id, post])).values()])
        setActivity(notifications.items)
        setRemoteUsers(current => [...new Map([...current, ...feed.users, ...suggestions, ...saved.users, ...notifications.users].map(user => [user.id, user])).values()])
        setRemoteCommunities(communityData.communities)
        setJoinedIds(communityData.joinedIds)
      } catch (error) {
        if (!active) return
        if (!(error instanceof ApiError && error.status === 401)) {
          setToast(error instanceof Error ? error.message : 'Gagal memuat data akun.')
        }
        setAuthUser(null)
        setRemoteUsers([])
        setRemoteCommunities([])
        setPosts(repo.getPosts())
        setFollowedIds(repo.getFollowedIds())
        setMutedIds(repo.getMutedIds())
        setBlockedIds(repo.getBlockedIds())
        setJoinedIds(repo.getJoinedCommunityIds())
        setActivity(repo.getActivity())
        setConversations(repo.getConversations())
        setCollections(repo.getCollections())
        setSavedCollections(repo.getSavedCollections())
      }
    }

    const handleAuthChanged = () => { void refreshAccountData() }
    window.addEventListener('unsaid:auth-changed', handleAuthChanged)
    void refreshAccountData()
    return () => {
      active = false
      window.removeEventListener('unsaid:auth-changed', handleAuthChanged)
    }
  }, [])

  useEffect(() => {
    const match = location.pathname.match(/^\/profile\/([^/]+)$/)
    if (!match) return
    let active = true
    const username = decodeURIComponent(match[1])
    void apiRequest<{ user: User; posts: Post[]; users: User[] }>(`/users/${encodeURIComponent(username)}`)
      .then(profile => {
        if (!active) return
        setRemoteUsers(current => [...new Map([...current, profile.user, ...profile.users].map(user => [user.id, user])).values()])
        setPosts(current => [...new Map([...current, ...profile.posts].map(post => [post.id, post])).values()])
      })
      .catch(() => undefined)
    return () => { active = false }
  }, [location.pathname])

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
    const captureInstallPrompt = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as InstallPromptEvent)
    }
    window.addEventListener('online', updateOnline)
    window.addEventListener('offline', updateOnline)
    window.addEventListener('beforeinstallprompt', captureInstallPrompt)
    return () => {
      window.removeEventListener('online', updateOnline)
      window.removeEventListener('offline', updateOnline)
      window.removeEventListener('beforeinstallprompt', captureInstallPrompt)
    }
  }, [])

  useEffect(() => { if (!authUser) repo.savePosts(posts) }, [authUser, posts])
  useEffect(() => { if (!authUser) repo.saveFollowedIds(followedIds) }, [authUser, followedIds])
  useEffect(() => { if (!authUser) repo.saveMutedIds(mutedIds) }, [authUser, mutedIds])
  useEffect(() => { if (!authUser) repo.saveBlockedIds(blockedIds) }, [authUser, blockedIds])
  useEffect(() => { if (!authUser) repo.saveJoinedCommunityIds(joinedIds) }, [authUser, joinedIds])
  useEffect(() => { repo.saveCustomCommunities(customCommunities) }, [customCommunities])
  useEffect(() => { repo.saveActivity(activity) }, [activity])
  useEffect(() => { repo.saveConversations(conversations) }, [conversations])
  useEffect(() => { repo.saveDrafts(drafts) }, [drafts])
  useEffect(() => { repo.saveCollections(collections) }, [collections])
  useEffect(() => { repo.saveSavedCollections(savedCollections) }, [savedCollections])
  useEffect(() => { repo.saveProfileEdit(profileEdit) }, [profileEdit])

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
      const controls = document
        .querySelector('[role="dialog"]')
        ?.querySelectorAll<HTMLElement>('button:not(:disabled), textarea, input:not(:disabled), select, a[href]')
      if (!controls?.length) return
      const first = controls[0]
      const last = controls[controls.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = oldOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [composeOpen, profileModalOpen])

  const unreadActivity = activity.filter(item => !item.read).length
  const currentUser = usersById[activeUserId]

  const persistApi = (path: string, options: Parameters<typeof apiRequest>[1]) => {
    if (!authUser) return
    void apiRequest(path, options).catch(error => {
      setToast(error instanceof Error ? error.message : 'Perubahan gagal disimpan ke server.')
    })
  }

  const resetComposer = () => {
    setComposeText('')
    setComposeTopic('')
    setComposeCommunityId('')
    setEditingPostId('')
    setComposeAnonymous(false)
    setComposePoll(false)
    setPollQuestion('')
    setPollOptions(['', ''])
    setComposeMedia('')
    setComposeTrackId('')
  }

  const openComposer = (text = '', communityId = '') => {
    setEditingPostId('')
    setComposeText(text)
    setComposeTrackId('')
    setComposeCommunityId(communityId)
    setComposeOpen(true)
  }

  const toggleLike = (id: string) => {
    const wasLiked = posts.find(post => post.id === id)?.liked ?? false
    setPosts(old => old.map(post => (post.id === id ? { ...post, liked: !post.liked, likes: post.likes + (post.liked ? -1 : 1) } : post)))
    persistApi(`/posts/${id}/reaction`, { method: wasLiked ? 'DELETE' : 'PUT' })
  }

  const toggleBookmark = (id: string) => {
    const target = posts.find(post => post.id === id)
    const next = !target?.bookmarked
    setPosts(old => old.map(post => (post.id === id ? { ...post, bookmarked: next } : post)))
    persistApi(`/posts/${id}/bookmark`, { method: next ? 'PUT' : 'DELETE', body: next ? { collection: 'Favorit' } : undefined })
    setSavedCollections(old => {
      const updated = { ...old }
      if (next) updated['Favorit'] = Array.from(new Set([...(updated['Favorit'] || []), id]))
      else Object.keys(updated).forEach(name => { updated[name] = updated[name].filter(postId => postId !== id) })
      return updated
    })
    setToast(next ? t('Disimpan ke Favorit') : t('Dihapus dari tersimpan'))
  }

  const addToCollection = (postId: string, collection: string) => {
    persistApi(`/posts/${postId}/bookmark`, { method: 'PUT', body: { collection } })
    setSavedCollections(old => ({ ...old, [collection]: Array.from(new Set([...(old[collection] || []), postId])) }))
    setPosts(old => old.map(post => (post.id === postId ? { ...post, bookmarked: true } : post)))
    setToast(t('Disimpan ke ') + t(collection))
  }

  const toggleRepost = (id: string) => {
    const wasReposted = posts.find(post => post.id === id)?.reposted ?? false
    setPosts(old => old.map(post => (post.id === id ? { ...post, reposted: !post.reposted, reposts: post.reposts + (post.reposted ? -1 : 1) } : post)))
    persistApi(`/posts/${id}/repost`, { method: wasReposted ? 'DELETE' : 'PUT' })
    setToast(t('Status bagikan ulang diperbarui'))
  }

  const quotePost = (id: string) => {
    const post = posts.find(item => item.id === id)
    if (!post) return
    const author = post.anonymous ? t('Seseorang') : usersById[post.userId]?.name || t('Seseorang')
    openComposer('“' + post.content.slice(0, 220) + (post.content.length > 220 ? '…' : '') + '” — ' + author + '\n\n')
    setComposeTopic(post.topic)
  }

  const votePoll = (postId: string, optionId: string) => {
    persistApi(`/posts/${postId}/poll/vote`, { method: 'POST', body: { optionId } })
    setPosts(old =>
      old.map(post => {
        if (post.id !== postId || !post.poll || post.poll.votedOptionId) return post
        return {
          ...post,
          poll: {
            ...post.poll,
            votedOptionId: optionId,
            options: post.poll.options.map(option =>
              option.id === optionId ? { ...option, votes: option.votes + 1 } : option,
            ),
          },
        }
      }),
    )
  }

  const hidePost = (id: string) => {
    setPosts(old => old.filter(post => post.id !== id))
    setToast(t('Postingan disembunyikan dari beranda'))
  }

  const editPost = (id: string) => {
    const post = posts.find(item => item.id === id)
    if (!post || post.userId !== activeUserId) return
    setEditingPostId(id)
    setComposeText(post.content)
    setComposeTopic(post.topic)
    setComposeCommunityId(post.communityId || '')
    setComposeTrackId(post.musicId || '')
    setComposeAnonymous(Boolean(post.anonymous))
    setComposeMedia(post.media || '')
    setComposePoll(Boolean(post.poll))
    setPollQuestion(post.poll?.question || '')
    setPollOptions(post.poll?.options.map(option => option.label) || ['', ''])
    setComposeOpen(true)
  }

  const deletePost = (id: string) => {
    if (!window.confirm(t('Hapus cerita ini? Tindakan ini tidak bisa dibatalkan.'))) return
    persistApi(`/posts/${id}`, { method: 'DELETE' })
    setPosts(old => old.filter(post => post.id !== id))
    setSavedCollections(old =>
      Object.fromEntries(Object.entries(old).map(([name, ids]) => [name, ids.filter(postId => postId !== id)])),
    )
    setToast(t('Cerita dihapus'))
  }

  const toggleFollow = (id: string) => {
    if (blockedIds.includes(id)) { setToast(t('Akun yang diblokir tidak bisa diikuti')); return }
    persistApi(`/users/${id}/follow`, { method: followedIds.includes(id) ? 'DELETE' : 'PUT' })
    setFollowedIds(old => (old.includes(id) ? old.filter(item => item !== id) : [...old, id]))
    setToast(followedIds.includes(id) ? t('Kamu berhenti mengikuti akun ini') : t('Akun diikuti'))
  }

  const muteAuthor = (id: string) => {
    persistApi(`/users/${id}/mute`, { method: mutedIds.includes(id) ? 'DELETE' : 'PUT' })
    setMutedIds(old => (old.includes(id) ? old : [...old, id]))
    setToast(t('Cerita dari akun ini disenyapkan'))
  }

  const blockAuthor = (id: string) => {
    if (id === activeUserId) return
    if (!window.confirm(t('Blokir akun ini? Cerita dan interaksinya akan disembunyikan dari akun demo.'))) return
    persistApi(`/users/${id}/block`, { method: 'PUT' })
    setBlockedIds(old => (old.includes(id) ? old : [...old, id]))
    setFollowedIds(old => old.filter(userId => userId !== id))
    setToast(t('Akun diblokir di perangkat ini'))
  }

  const unblockAuthor = (id: string) => {
    persistApi(`/users/${id}/block`, { method: 'DELETE' })
    setBlockedIds(old => old.filter(userId => userId !== id))
    setToast(t('Akun dibuka blokirnya'))
  }

  const unmuteAuthor = (id: string) => {
    persistApi(`/users/${id}/mute`, { method: 'DELETE' })
    setMutedIds(old => old.filter(userId => userId !== id))
    setToast(t('Akun tidak lagi disenyapkan'))
  }

  const toggleCommunity = (id: string) => {
    persistApi(`/communities/${id}/membership`, { method: joinedIds.includes(id) ? 'DELETE' : 'PUT' })
    setJoinedIds(old => (old.includes(id) ? old.filter(item => item !== id) : [...old, id]))
    setToast(joinedIds.includes(id) ? t('Kamu keluar dari komunitas') : t('Selamat datang di komunitas'))
  }

  const addReply = (postId: string, text: string, parentId?: string) => {
    if (authUser) {
      void apiRequest<Reply>(`/posts/${postId}/replies`, {
        method: 'POST',
        body: { content: text, parentId },
      }).then(reply => setPosts(old => old.map(post => post.id === postId
        ? { ...post, replyCount: post.replyCount + 1, replies: [...post.replies, reply] }
        : post))).catch(error => setToast(error instanceof Error ? error.message : 'Balasan gagal dikirim.'))
      return
    }
    const reply: Reply = {
      id: 'r-' + (crypto.randomUUID?.() ?? Date.now()),
      userId: activeUserId,
      parentId,
      content: text,
      createdAt: 'baru saja',
      likes: 0,
    }
    setPosts(old =>
      old.map(post =>
        post.id === postId ? { ...post, replyCount: post.replyCount + 1, replies: [...post.replies, reply] } : post,
      ),
    )
    setToast(t('Balasanmu sudah dikirim'))
  }

  const submitPost = () => {
    const musicId = getTrack(composeTrackId)?.id
    if (!composeText.trim() && !composeMedia && !composePoll && !musicId) {
      setToast(t('Tulis sesuatu dulu sebelum membagikan'))
      return
    }
    if (composePoll && pollOptions.filter(option => option.trim()).length < 2) {
      setToast(t('Polling perlu setidaknya dua pilihan'))
      return
    }
    const now = Date.now()
    const topic = composeTopic.trim().replace(/^#/, '') || 'cerita'
    const poll = composePoll
      ? {
          question: pollQuestion.trim() || 'Pilih yang paling menggambarkanmu',
          options: pollOptions
            .filter(option => option.trim())
            .map((label, index) => ({ id: 'new-opt-' + index, label: label.trim(), votes: 0 })),
          closesAt: '3 hari lagi',
        }
      : undefined

    if (editingPostId) {
      if (authUser) {
        void apiRequest<{ post: Post; users: User[] }>(`/posts/${editingPostId}`, {
          method: 'PATCH',
          body: {
            content: composeText.trim(),
            topic,
            communityId: composeCommunityId || undefined,
            anonymous: composeAnonymous,
            musicId,
          },
        }).then(result => {
          setPosts(old => old.map(post => post.id === result.post.id ? result.post : post))
          setRemoteUsers(current => [...new Map([...current, ...result.users].map(user => [user.id, user])).values()])
          setToast(t('Cerita diperbarui'))
        }).catch(error => setToast(error instanceof Error ? error.message : 'Cerita gagal diperbarui.'))
        setComposeOpen(false)
        resetComposer()
        return
      }
      setPosts(old =>
        old.map(post =>
          post.id === editingPostId
            ? {
                ...post,
                content: composeText.trim(),
                topic,
                communityId: composeCommunityId || undefined,
                anonymous: composeAnonymous,
                media: composeMedia || undefined,
                poll,
                musicId,
              }
            : post,
        ),
      )
      setComposeOpen(false)
      resetComposer()
      setToast(t('Cerita diperbarui'))
      return
    }

    const newPost: Post = {
      id: 'p-new-' + now,
      userId: activeUserId,
      createdAt: 'baru saja',
      content: composeText.trim(),
      topic,
      communityId: composeCommunityId || undefined,
      likes: 0,
      replyCount: 0,
      reposts: 0,
      liked: false,
      reposted: false,
      bookmarked: false,
      anonymous: composeAnonymous,
      media: composeMedia || undefined,
      mediaAlt: 'Gambar yang kamu bagikan',
      replies: [],
      poll,
      musicId,
    }
    if (authUser) {
      void (async () => {
        let mediaId: string | undefined
        if (composeMedia.startsWith('data:')) {
          const image = await fetch(composeMedia).then(response => response.blob())
          const media = await apiRequest<{ mediaId: string; uploadUrl: string }>('/media/presign', {
            method: 'POST',
            body: { fileName: 'unsaid-image', contentType: image.type || 'image/jpeg', byteSize: image.size },
          })
          const uploadResponse = await fetch(media.uploadUrl, {
            method: 'PUT',
            headers: { 'Content-Type': image.type || 'image/jpeg' },
            body: image,
            credentials: 'include',
          })
          if (!uploadResponse.ok) throw new Error('Gambar gagal diunggah.')
          mediaId = media.mediaId
        }
        return apiRequest<{ post: Post; users: User[] }>('/posts', {
          method: 'POST',
          body: {
            content: newPost.content,
            topic,
            communityId: newPost.communityId,
            anonymous: composeAnonymous,
            musicId,
            mediaId,
            poll: poll ? { question: poll.question, options: poll.options.map(option => option.label) } : undefined,
          },
        })
      })().then(result => {
        setPosts(old => [result.post, ...old.filter(post => post.id !== result.post.id)])
        setRemoteUsers(current => [...new Map([...current, ...result.users].map(user => [user.id, user])).values()])
        setToast(t('Ceritamu sudah dibagikan'))
      }).catch(error => setToast(error instanceof Error ? error.message : 'Cerita gagal dibagikan.'))
      setComposeOpen(false)
      resetComposer()
      navigate('/home')
      return
    }
    setPosts(old => [newPost, ...old])
    setComposeOpen(false)
    resetComposer()
    setToast(t('Ceritamu sudah dibagikan'))
    navigate('/home')
  }

  const saveDraft = () => {
    if (!composeText.trim() && !composeTrackId) { setToast(t('Draft kosong tidak disimpan')); return }
    setDrafts(old => [{ id: 'd-' + Date.now(), content: composeText, musicId: getTrack(composeTrackId)?.id, createdAt: 'baru saja' }, ...old])
    setComposeOpen(false)
    setEditingPostId('')
    setToast(t('Draft disimpan'))
  }

  const toggleActivityRead = (id: string) => {
    persistApi(`/notifications/${id}/read`, { method: 'PATCH' })
    setActivity(old => old.map(item => (item.id === id ? { ...item, read: true } : item)))
  }

  const markAllRead = () => {
    persistApi('/notifications/read-all', { method: 'POST' })
    setActivity(old => old.map(item => ({ ...item, read: true })))
    setToast(t('Semua aktivitas ditandai sudah dibaca'))
  }

  const sendMessage = (conversationId: string, text: string, attachment?: ChatAttachment) => {
    const clean = text.trim()
    if (!clean && !attachment) return
    const message: ChatMessage = {
      id: 'm-' + (crypto.randomUUID?.() ?? Date.now()),
      senderId: activeUserId,
      text: clean,
      createdAt: 'baru saja',
      read: true,
      attachment,
    }
    setConversations(previous => {
      const existing = previous.find(item => item.id === conversationId)
      if (!existing) return previous
      return [{ ...existing, messages: [...existing.messages, message], unread: 0 }, ...previous.filter(item => item.id !== conversationId)]
    })
  }

  const sendStoryTo = (postId: string, recipientId: string) => {
    const recipient = usersById[recipientId]
    if (!recipient || recipientId === activeUserId || blockedIds.includes(recipientId)) return
    const message: ChatMessage = {
      id: 'm-share-' + (crypto.randomUUID?.() ?? Date.now()),
      senderId: activeUserId,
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
    setConversations(old => old.map(conversation => (conversation.id === conversationId ? { ...conversation, unread: 0 } : conversation)))
  }

  const toggleConversationPinned = (conversationId: string) =>
    setConversations(old => old.map(c => (c.id === conversationId ? { ...c, pinned: !c.pinned } : c)))

  const toggleConversationMuted = (conversationId: string) =>
    setConversations(old => old.map(c => (c.id === conversationId ? { ...c, muted: !c.muted } : c)))

  const deleteConversation = (conversationId: string) => {
    setConversations(old => old.filter(c => c.id !== conversationId))
    setSelectedConversationId(selected => (selected === conversationId ? '' : selected))
    setToast(t('Percakapan dihapus dari inbox'))
  }

  const blockConversationParticipant = (userId: string) => {
    setSelectedConversationId('')
    blockAuthor(userId)
  }

  const markConversationUnread = (conversationId: string) =>
    setConversations(old => old.map(c => (c.id === conversationId ? { ...c, unread: Math.max(1, c.unread) } : c)))

  const markConversationRead = (conversationId: string) =>
    setConversations(old => old.map(c => (c.id === conversationId ? { ...c, unread: 0 } : c)))

  const startConversation = (participantId: string) => {
    const existing = conversations.find(c => c.participantId === participantId)
    if (existing) { openConversation(existing.id); return }
    if (!usersById[participantId] || participantId === activeUserId || blockedIds.includes(participantId)) return
    const conversation: Conversation = { id: 'dm-' + participantId, participantId, messages: [], unread: 0 }
    setConversations(old => (old.some(item => item.participantId === participantId) ? old : [conversation, ...old]))
    setSelectedConversationId(conversation.id)
  }

  const createCollection = () => {
    const clean = newCollection.trim()
    if (!clean) return
    if (collections.includes(clean)) { setToast(t('Nama koleksi sudah digunakan')); return }
    setCollections(old => [...old, clean])
    setSelectedCollection(clean)
    setNewCollection('')
    setToast(t('Koleksi dibuat'))
  }

  const installApp = async () => {
    if (installPrompt?.prompt) {
      await installPrompt.prompt()
      const choice = await installPrompt.userChoice
      setToast(
        choice?.outcome === 'accepted'
          ? t('Unsaid ditambahkan ke layar utama')
          : t('Kamu bisa memasangnya kapan saja dari menu browser'),
      )
      setInstallPrompt(null)
      return
    }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent)
    setToast(
      ios
        ? t('Di Safari, tekan Bagikan lalu pilih Tambahkan ke Layar Utama.')
        : t('Buka menu browser, lalu pilih Install app atau Tambahkan ke layar utama.'),
    )
  }

  const createCommunity = (name: string, description: string, icon: string, color: string, cover: string) => {
    const cleanName = name.trim()
    const timestamp = Date.now()
    const slug =
      cleanName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '') ||
      'ruang-' + timestamp.toString(36)
    if (allCommunities.some(item => item.slug === slug || item.name.toLowerCase() === cleanName.toLowerCase())) {
      return t('Sudah ada ruang dengan nama serupa')
    }
    if (authUser) {
      void apiRequest<Community>('/communities', {
        method: 'POST',
        body: { name: cleanName, description: description.trim(), icon, color, cover },
      }).then(community => {
        setRemoteCommunities(old => [community, ...old])
        setJoinedIds(old => old.includes(community.id) ? old : [...old, community.id])
        setToast(t('Ruang “') + community.name + t('” dibuat'))
        navigate('/communities/' + community.slug)
      }).catch(error => setToast(error instanceof Error ? error.message : 'Ruang gagal dibuat.'))
      return
    }
    const community: Community = {
      id: 'c-custom-' + timestamp,
      name: cleanName,
      slug,
      description: description.trim(),
      members: 1,
      postsToday: 0,
      topic: slug,
      icon,
      color,
      cover,
    }
    setCustomCommunities(old => [...old, community])
    setJoinedIds(old => [...old, community.id])
    setToast(t('Ruang “') + cleanName + t('” dibuat'))
    navigate('/communities/' + slug)
  }

  const removeDraft = (id: string) => setDrafts(old => old.filter(draft => draft.id !== id))
  const updateProfile = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (authUser) {
      void apiRequest<User>('/me', { method: 'PATCH', body: profileEdit }).then(user => {
        setAuthUser(user)
        setProfileEdit({ name: user.name, username: user.username, bio: user.bio })
        setRemoteUsers(old => [...old.filter(item => item.id !== user.id), user])
        setToast(t('Profil diperbarui'))
      }).catch(error => setToast(error instanceof Error ? error.message : 'Profil gagal diperbarui.'))
      setProfileModalOpen(false)
      return
    }
    setProfileModalOpen(false)
    setToast(t('Profil diperbarui'))
  }
  const goToPost = (id: string) => navigate('/post/' + id)

  const model: AppModel = {
    primaryColor, setPrimaryColor,
    createCommunityOpen, setCreateCommunityOpen,
    posts, setPosts, usersById, currentUser, followedIds, mutedIds, blockedIds, joinedIds, activity, conversations, drafts,
    readingSize, setReadingSize, readingCustomSize, setReadingCustomSize, calm, communities: allCommunities,
    isOnline, installAvailable: Boolean(installPrompt), installApp,
    collections, savedCollections, profileEdit, setProfileEdit, unreadActivity, toast, setToast,
    composeOpen, setComposeOpen, composeText, setComposeText, composeTrackId, setComposeTrackId,
    composeTopic, setComposeTopic, composeCommunityId, setComposeCommunityId, editingPostId,
    composeAnonymous, setComposeAnonymous, composePoll, setComposePoll, pollQuestion, setPollQuestion,
    pollOptions, setPollOptions, composeMedia, setComposeMedia, feedTab, setFeedTab,
    searchQuery, setSearchQuery, communityQuery, setCommunityQuery,
    selectedConversationId, setSelectedConversationId, profileTab, setProfileTab,
    selectedCollection, setSelectedCollection, profileModalOpen, setProfileModalOpen,
    newCollection, setNewCollection,
    toggleLike, toggleBookmark, addToCollection, toggleRepost, votePoll, hidePost, editPost, deletePost,
    muteAuthor, blockAuthor, unblockAuthor, unmuteAuthor, toggleFollow, toggleCommunity, addReply, submitPost,
    saveDraft, quotePost, resetComposer, openComposer, toggleActivityRead, markAllRead, sendMessage,
    openConversation, startConversation, createCollection, removeDraft, updateProfile, goToPost,
    createCommunity, setSharedStoryId,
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
  const recipients = recipientIds
    .filter(id => id !== activeUserId && !blockedIds.includes(id))
    .map(id => usersById[id])
    .filter(Boolean)

  return (
    <EffectsContext.Provider value={true}>
      <MotionConfig reducedMotion={calm ? 'always' : 'user'} transition={{ duration: calm ? 0 : 0.18 }}>
        <div
          className={[
            'app-frame',
            blankShell && 'app-frame-blank',
            messagesOnly && 'app-frame-messages',
            settingsOnly && 'app-frame-settings',
          ].filter(Boolean).join(' ')}
        >
          {blankShell ? (
            <main className="blank-route">
              <Suspense fallback={<FeedLoadStage phase="spinner" />}>
                <Routes>
                  <Route path="/" element={<WelcomePage calm={calm} />} />
                  <Route path="/welcome" element={<Navigate to="/" replace />} />
                  <Route path="/signin" element={<AuthPage mode="signin" model={model} />} />
                  <Route path="/signup" element={<AuthPage mode="signup" model={model} />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </main>
          ) : (
            <>
              <aside className="left-rail"><DesktopNav model={model} /></aside>
              <header className="mobile-header">
                <Link to="/home" aria-label={t('Unsaid beranda')}><Wordmark /></Link>
                <Link
                  to="/discover"
                  className="icon-button"
                  aria-label={t('Cari')}
                  onClick={() => {
                    if (location.pathname === '/discover') document.getElementById('discover-query')?.focus()
                  }}
                >
                  <Search size={22} />
                </Link>
              </header>
              <main className="main-column">
                {!model.isOnline && (
                  <div className="offline-banner">
                    <span />{t('Kamu sedang offline. Cerita tersimpan di perangkat ini.')}
                  </div>
                )}
                <Routes>
                  <Route path="/home" element={<Suspense fallback={<FeedLoadStage phase="spinner" />}><HomePage model={model} /></Suspense>} />
                  <Route path="/discover" element={<Suspense fallback={<PageSkeleton kind="discover" />}><ApiPageLoader key={location.pathname} kind="discover"><DiscoverPage model={model} /></ApiPageLoader></Suspense>} />
                  <Route path="/communities" element={<Suspense fallback={<PageSkeleton kind="communities" />}><ApiPageLoader key={location.pathname} kind="communities"><CommunitiesPage model={model} /></ApiPageLoader></Suspense>} />
                  <Route path="/communities/:slug" element={<Suspense fallback={<PageSkeleton kind="communities" />}><ApiPageLoader key={location.pathname} kind="communities"><CommunityPage model={model} /></ApiPageLoader></Suspense>} />
                  <Route path="/activity" element={<Suspense fallback={<PageSkeleton kind="activity" />}><ApiPageLoader key={location.pathname} kind="activity"><ActivityPage model={model} /></ApiPageLoader></Suspense>} />
                  <Route
                    path="/messages"
                    element={
                      <Suspense fallback={<PageSkeleton kind="messages" />}>
                        <ApiPageLoader key={location.pathname} kind="messages">
                          <MessagesPage
                            conversations={conversations}
                            usersById={usersById}
                            posts={posts}
                            currentUserId={activeUserId}
                            blockedIds={blockedIds}
                            selectedId={selectedConversationId}
                            openConversation={openConversation}
                            closeConversation={() => setSelectedConversationId('')}
                            toggleConversationPinned={toggleConversationPinned}
                            toggleConversationMuted={toggleConversationMuted}
                            deleteConversation={deleteConversation}
                            blockParticipant={blockConversationParticipant}
                            markConversationUnread={markConversationUnread}
                            markConversationRead={markConversationRead}
                            startConversation={startConversation}
                            sendMessage={sendMessage}
                            calm={calm}
                          />
                        </ApiPageLoader>
                      </Suspense>
                    }
                  />
                  <Route path="/saved" element={<Suspense fallback={<PageSkeleton kind="saved" />}><ApiPageLoader key={location.pathname} kind="saved"><SavedPage model={model} /></ApiPageLoader></Suspense>} />
                  <Route path="/profile" element={<Suspense fallback={<PageSkeleton kind="profile" />}><ApiPageLoader key={location.pathname} kind="profile"><ProfilePage model={model} /></ApiPageLoader></Suspense>} />
                  <Route path="/profile/:username" element={<Suspense fallback={<PageSkeleton kind="profile" />}><ApiPageLoader key={location.pathname} kind="profile"><ProfilePage model={model} /></ApiPageLoader></Suspense>} />
                  <Route path="/settings" element={<Suspense fallback={<PageSkeleton kind="settings" />}><ApiPageLoader key={location.pathname} kind="settings"><SettingsPage model={model} /></ApiPageLoader></Suspense>} />
                  <Route path="/drafts" element={<Suspense fallback={<PageSkeleton kind="drafts" />}><ApiPageLoader key={location.pathname} kind="drafts"><DraftsPage model={model} /></ApiPageLoader></Suspense>} />
                  <Route path="/post/:postId" element={<Suspense fallback={<PageSkeleton kind="thread" />}><ApiPageLoader key={location.pathname} kind="thread"><PostPage model={model} /></ApiPageLoader></Suspense>} />
                  <Route path="*" element={<Navigate to="/home" replace />} />
                </Routes>
              </main>
              {!messagesOnly && !settingsOnly && <aside className="right-rail"><RightRail model={model} /></aside>}
              <ReaderDock
                compose={() => openComposer()}
                contextAction={() => setCreateCommunityOpen(true)}
                contextLabel={t('Buat komunitas')}
                unread={unreadActivity}
              />
            </>
          )}

          <AnimatePresence>
            {(composeOpen || profileModalOpen) && (
              <motion.div
                key="editor"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: calm ? 0 : 0.16 }}
                className="modal-backdrop"
                onMouseDown={event => {
                  if (event.target === event.currentTarget) {
                    setComposeOpen(false)
                    setProfileModalOpen(false)
                  }
                }}
              >
                {composeOpen && <ComposerModal model={model} />}
                {profileModalOpen && <ProfileEditorModal model={model} />}
              </motion.div>
            )}
          </AnimatePresence>

          {sharedStory && (
            <SendStoryDialog
              post={sharedStory}
              recipients={recipients}
              onClose={() => setSharedStoryId('')}
              onCopied={() => setToast(t('Tautan cerita disalin'))}
              onSend={ids => ids.forEach(recipientId => sendStoryTo(sharedStory.id, recipientId))}
            />
          )}
          <Toast message={toast} onClose={() => setToast('')} />
        </div>
      </MotionConfig>
    </EffectsContext.Provider>
  )
}

export default App
