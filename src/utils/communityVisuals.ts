import {
  Briefcase,
  Clapperboard,
  Coffee,
  Cpu,
  GraduationCap,
  Heart,
  MapPin,
  MessageCircle,
  Music2,
  Wallet,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { Community } from '../types'

export const communityIconChoices: { id: string; label: string; Icon: LucideIcon }[] = [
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

export const communityColorChoices = [
  { id: 'coral', label: 'Terakota', color: '#c46f5f' },
  { id: 'blue', label: 'Samudra', color: '#527b9b' },
  { id: 'green', label: 'Hutan', color: '#4f826d' },
  { id: 'purple', label: 'Lavender', color: '#8069a3' },
  { id: 'rose', label: 'Mawar', color: '#b35f7e' },
  { id: 'coffee', label: 'Kopi', color: '#8b674b' },
  { id: 'sand', label: 'Pasir', color: '#a08c65' },
  { id: 'sky', label: 'Langit', color: '#4c8b9b' },
]

export const communityMotifChoices = [
  { id: 'motif-orbit', label: 'Orbit' },
  { id: 'motif-waves', label: 'Gelombang' },
  { id: 'motif-grid', label: 'Grid' },
  { id: 'motif-frame', label: 'Bidang' },
  { id: 'motif-sun', label: 'Cahaya' },
]

export const communityIcons = Object.fromEntries(
  communityIconChoices.map(choice => [choice.id, choice.Icon]),
) as Record<string, LucideIcon>

export function resolveCommunityVisual(community: Community) {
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
  const inferred = presets.find(preset => preset.test.test(text)) || {
    icon: 'message',
    color: 'coral',
    cover: 'motif-orbit',
  }
  const color = communityColorChoices.some(choice => choice.id === community.color)
    ? community.color!
    : inferred.color
  const icon = communityIcons[community.icon || ''] ? community.icon! : inferred.icon
  const cover = community.cover?.startsWith('motif-') ? community.cover : inferred.cover
  return { icon, color, cover }
}