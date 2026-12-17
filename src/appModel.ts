import type { Dispatch, FormEvent, SetStateAction } from 'react'
import type {
  ActivityItem,
  ChatAttachment,
  Community,
  Conversation,
  Draft,
  Post,
  User,
} from './types'

export type ProfileEdit = {
  name: string
  username: string
  bio: string
}

export type SavedCollections = Record<string, string[]>

export interface AppModel {
  primaryColor: string
  setPrimaryColor: Dispatch<SetStateAction<string>>
  createCommunityOpen: boolean
  setCreateCommunityOpen: Dispatch<SetStateAction<boolean>>
  posts: Post[]
  setPosts: Dispatch<SetStateAction<Post[]>>
  usersById: Record<string, User>
  currentUser: User
  followedIds: string[]
  mutedIds: string[]
  blockedIds: string[]
  joinedIds: string[]
  activity: ActivityItem[]
  conversations: Conversation[]
  drafts: Draft[]
  readingSize: string
  setReadingSize: Dispatch<SetStateAction<string>>
  readingCustomSize: number
  setReadingCustomSize: Dispatch<SetStateAction<number>>
  calm: boolean
  communities: Community[]
  isOnline: boolean
  installAvailable: boolean
  installApp: () => Promise<void>
  collections: string[]
  savedCollections: SavedCollections
  profileEdit: ProfileEdit
  setProfileEdit: Dispatch<SetStateAction<ProfileEdit>>
  unreadActivity: number
  toast: string
  setToast: Dispatch<SetStateAction<string>>
  composeOpen: boolean
  setComposeOpen: Dispatch<SetStateAction<boolean>>
  composeText: string
  setComposeText: Dispatch<SetStateAction<string>>
  composeTrackId: string
  setComposeTrackId: Dispatch<SetStateAction<string>>
  composeTopic: string
  setComposeTopic: Dispatch<SetStateAction<string>>
  composeCommunityId: string
  setComposeCommunityId: Dispatch<SetStateAction<string>>
  editingPostId: string
  composeAnonymous: boolean
  setComposeAnonymous: Dispatch<SetStateAction<boolean>>
  composePoll: boolean
  setComposePoll: Dispatch<SetStateAction<boolean>>
  pollQuestion: string
  setPollQuestion: Dispatch<SetStateAction<string>>
  pollOptions: string[]
  setPollOptions: Dispatch<SetStateAction<string[]>>
  composeMedia: string
  setComposeMedia: Dispatch<SetStateAction<string>>
  feedTab: string
  setFeedTab: Dispatch<SetStateAction<string>>
  searchQuery: string
  setSearchQuery: Dispatch<SetStateAction<string>>
  communityQuery: string
  setCommunityQuery: Dispatch<SetStateAction<string>>
  selectedConversationId: string
  setSelectedConversationId: Dispatch<SetStateAction<string>>
  profileTab: string
  setProfileTab: Dispatch<SetStateAction<string>>
  selectedCollection: string
  setSelectedCollection: Dispatch<SetStateAction<string>>
  profileModalOpen: boolean
  setProfileModalOpen: Dispatch<SetStateAction<boolean>>
  newCollection: string
  setNewCollection: Dispatch<SetStateAction<string>>
  toggleLike: (id: string) => void
  toggleBookmark: (id: string) => void
  addToCollection: (postId: string, collection: string) => void
  toggleRepost: (id: string) => void
  votePoll: (postId: string, optionId: string) => void
  hidePost: (id: string) => void
  editPost: (id: string) => void
  deletePost: (id: string) => void
  muteAuthor: (id: string) => void
  blockAuthor: (id: string) => void
  unblockAuthor: (id: string) => void
  unmuteAuthor: (id: string) => void
  toggleFollow: (id: string) => void
  toggleCommunity: (id: string) => void
  addReply: (postId: string, text: string, parentId?: string) => void
  submitPost: () => void
  saveDraft: () => void
  quotePost: (id: string) => void
  resetComposer: () => void
  openComposer: (text?: string, communityId?: string) => void
  toggleActivityRead: (id: string) => void
  markAllRead: () => void
  sendMessage: (conversationId: string, text: string, attachment?: ChatAttachment) => void
  openConversation: (conversationId: string) => void
  startConversation: (participantId: string) => void
  createCollection: () => void
  removeDraft: (id: string) => void
  updateProfile: (event: FormEvent<HTMLFormElement>) => void
  goToPost: (id: string) => void
  createCommunity: (name: string, description: string, icon: string, color: string, cover: string) => string | undefined
  setSharedStoryId: Dispatch<SetStateAction<string>>
}