export type ThemePreference = 'light' | 'dark' | 'system'

export type User = {
  id: string
  name: string
  username: string
  avatar: string
  bio: string
  interests: string[]
  verified?: boolean
  online?: boolean
}

export type PollOption = { id: string; label: string; votes: number }

export type Poll = {
  question: string
  options: PollOption[]
  closesAt: string
  votedOptionId?: string
}

export type Reply = {
  id: string
  userId: string
  parentId?: string
  content: string
  createdAt: string
  likes: number
}

export type Post = {
  id: string
  userId: string
  createdAt: string
  content: string
  topic: string
  communityId?: string
  likes: number
  replyCount: number
  reposts: number
  liked: boolean
  reposted: boolean
  bookmarked: boolean
  anonymous?: boolean
  musicId?: string
  media?: string
  mediaAlt?: string
  poll?: Poll
  replies: Reply[]
  pinned?: boolean
}

export type Community = {
  id: string
  name: string
  slug: string
  description: string
  members: number
  postsToday: number
  topic: string
  /** Lucide icon key used for the community identity. */
  icon?: string
  /** Preset theme color key. */
  color?: string
  /** Background motif class, e.g. motif-orbit. */
  cover: string
  /** Legacy saved value; new communities use an icon key instead. */
  emoji?: string
}

export type ActivityItem = {
  id: string
  type: 'like' | 'reply' | 'follow' | 'repost' | 'mention' | 'community'
  actorId: string
  postId?: string
  text?: string
  createdAt: string
  read: boolean
}

export type ChatAttachment = { id: string; name: string; kind: 'image' | 'document' }

export type ChatMessage = {
  id: string
  senderId: string
  text: string
  createdAt: string
  read: boolean
  sharedPostId?: string
  attachment?: ChatAttachment
}

export type Conversation = {
  id: string
  participantId: string
  messages: ChatMessage[]
  unread: number
  pinned?: boolean
  muted?: boolean
}

export type Draft = { id: string; content: string; createdAt: string; musicId?: string }

export type UserPreferences = {
  theme: ThemePreference
  reducedMotion: boolean
  reducedTransparency: boolean
}
