import type { ProfileEdit, SavedCollections } from '../appModel'
import {
  addDemoConversationHistory,
  addDemoThread,
  currentUserId,
  seedActivity,
  seedConversations,
  seedPosts,
  users,
} from '../data'
import { addFeaturedDemoPosts } from '../demoStories'
import { clearUnsaidStorage, readStore, writeStore } from '../lib/storage'
import type { ActivityItem, Community, Conversation, Draft, Post } from '../types'

export interface UnsaidRepository {
  getPosts: () => Post[]
  savePosts: (posts: Post[]) => void
  getFollowedIds: () => string[]
  saveFollowedIds: (ids: string[]) => void
  getMutedIds: () => string[]
  saveMutedIds: (ids: string[]) => void
  getBlockedIds: () => string[]
  saveBlockedIds: (ids: string[]) => void
  getJoinedCommunityIds: () => string[]
  saveJoinedCommunityIds: (ids: string[]) => void
  getCustomCommunities: () => Community[]
  saveCustomCommunities: (communities: Community[]) => void
  getActivity: () => ActivityItem[]
  saveActivity: (items: ActivityItem[]) => void
  getConversations: () => Conversation[]
  saveConversations: (conversations: Conversation[]) => void
  getDrafts: () => Draft[]
  saveDrafts: (drafts: Draft[]) => void
  getCollections: () => string[]
  saveCollections: (collections: string[]) => void
  getSavedCollections: () => SavedCollections
  saveSavedCollections: (saved: SavedCollections) => void
  getProfileEdit: () => ProfileEdit
  saveProfileEdit: (profile: ProfileEdit) => void
  resetDemoData: () => void
}

export const localUnsaidRepository: UnsaidRepository = {
  getPosts() {
    const saved = addDemoThread(readStore('posts', seedPosts))
    return addFeaturedDemoPosts(saved, seedPosts, currentUserId)
  },
  savePosts(posts) {
    if (writeStore('posts', posts)) writeStore('demo-feed-v1', true)
  },
  getFollowedIds: () => readStore('following', ['u-1', 'u-2', 'u-3', 'u-5', 'u-9', 'u-12']),
  saveFollowedIds: ids => { writeStore('following', ids) },
  getMutedIds: () => readStore('muted', []),
  saveMutedIds: ids => { writeStore('muted', ids) },
  getBlockedIds: () => readStore('blocked', []),
  saveBlockedIds: ids => { writeStore('blocked', ids) },
  getJoinedCommunityIds: () => readStore('joined', ['c-cerita', 'c-kuliah', 'c-relasi']),
  saveJoinedCommunityIds: ids => { writeStore('joined', ids) },
  getCustomCommunities: () => readStore('custom-communities', []),
  saveCustomCommunities: items => { writeStore('custom-communities', items) },
  getActivity: () => readStore('activity', seedActivity),
  saveActivity: items => { writeStore('activity', items) },
  getConversations() {
    const saved = readStore('conversations', seedConversations)
    return readStore('demo-chat-v1', false) ? saved : addDemoConversationHistory(saved)
  },
  saveConversations(conversations) {
    if (writeStore('conversations', conversations)) writeStore('demo-chat-v1', true)
  },
  getDrafts: () => readStore('drafts', []),
  saveDrafts: drafts => { writeStore('drafts', drafts) },
  getCollections: () => readStore('collections', ['Favorit', 'Baca nanti', 'Obrolan penting']),
  saveCollections: collections => { writeStore('collections', collections) },
  getSavedCollections: () => readStore('saved-collections', {}),
  saveSavedCollections: saved => { writeStore('saved-collections', saved) },
  getProfileEdit() {
    const saved = readStore<Partial<ProfileEdit>>('profile', {})
    return {
      name: saved.name ?? users[0].name,
      username: saved.username ?? users[0].username,
      bio: saved.bio ?? users[0].bio,
    }
  },
  saveProfileEdit: profile => { writeStore('profile', profile) },
  resetDemoData() {
    clearUnsaidStorage()
  },
}