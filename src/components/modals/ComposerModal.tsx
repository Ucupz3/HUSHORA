import { useState } from 'react'
import type { ChangeEvent } from 'react'
import { motion } from 'motion/react'
import { Menu as GlisseMenu, SegmentedControl } from 'glisse'
import {
  BarChart3,
  Check,
  ChevronDown,
  ChevronRight,
  Ellipsis,
  Eye,
  EyeOff,
  FileText,
  ImagePlus,
  Music2,
  Plus,
  Settings2,
  Smile,
  X,
} from 'lucide-react'
import type { AppModel } from '../../appModel'
import { useT } from '../../language'
import { getTrack } from '../../music'
import type { Community } from '../../types'
import { MusicPicker, PostMusic } from '../PostMusic'
import { SwipeDismissGrip } from '../SwipeDismissGrip'
import { Avatar } from '../ui'

export function ComposerModal({ model }: { model: AppModel }) {
  const t = useT()
  const [musicOpen, setMusicOpen] = useState(false)
  const track = getTrack(model.composeTrackId)
  const communityOptions = [
    { value: 'no-community', label: t('Tanpa komunitas') },
    ...model.communities.map((community: Community) => ({ value: community.id, label: community.name })),
  ]
  const selectedCommunity =
    communityOptions.find(option => option.value === (model.composeCommunityId || 'no-community')) ??
    communityOptions[0]
  const communityMenuItems = communityOptions.map(option => ({
    label: (
      <span className="composer-community-option">
        {option.label}
        {selectedCommunity.value === option.value && <Check size={15} />}
      </span>
    ),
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
        model.setComposeMedia(canvas.toDataURL('image/jpeg', 0.78))
      }
      image.onerror = () => model.setToast(t('Gambar tidak bisa dibaca'))
      image.src = String(reader.result || '')
    }
    reader.readAsDataURL(file)
  }

  return (
    <motion.section
      initial={{ y: model.calm ? 0 : 24 }}
      animate={{ y: 0 }}
      exit={{ y: model.calm ? 0 : 16 }}
      transition={model.calm ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 35 }}
      className="composer-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="composer-title"
    >
      <SwipeDismissGrip label={t('Tarik ke bawah untuk menutup')} onDismiss={() => model.setComposeOpen(false)} />
      <header className="modal-header composer-header">
        <button className="composer-cancel" onClick={() => model.setComposeOpen(false)}>{t('Batal')}</button>
        <h2 id="composer-title">{model.editingPostId ? t('Edit cerita') : t('Cerita baru')}</h2>
        <div className="compose-header-actions">
          <button className="icon-button quiet composer-draft-icon" onClick={model.saveDraft} aria-label={t('Simpan draft')} title={t('Simpan draft')}>
            <FileText size={20} />
          </button>
          <button className="icon-button quiet composer-more-icon" onClick={model.saveDraft} aria-label={t('Opsi cerita')}>
            <Ellipsis size={22} />
          </button>
        </div>
      </header>
      <div className="composer-main">
        <div className="composer-author-row">
          <Avatar user={model.currentUser} />
          <div className="composer-author-meta">
            <strong>{model.currentUser.name}</strong>
            <span className="composer-community-picker">
              <ChevronRight size={15} />
              <GlisseMenu
                className="composer-community-menu"
                aria-label={t('Pilih komunitas')}
                icon={<span className="composer-community-trigger">{selectedCommunity.label}<ChevronDown size={15} /></span>}
                items={communityMenuItems}
              />
            </span>
          </div>
        </div>
        <div className="composer-input-wrap">
          <label className="sr-only" htmlFor="composer-content">{t('Tulis cerita')}</label>
          <textarea
            autoFocus
            id="composer-content"
            value={model.composeText}
            onChange={event => model.setComposeText(event.target.value)}
            maxLength={1000}
            placeholder={t('Apa yang sedang ada di pikiranmu?')}
            rows={6}
          />
          <div className="composer-reference-tools">
            <label className="tool-button" title={t('Tambahkan gambar')}>
              <ImagePlus size={21} />
              <input type="file" accept="image/*" onChange={uploadImage} />
            </label>
            <button
              className={'tool-button ' + (track ? 'tool-active' : '')}
              aria-label={t('Tambahkan lagu')}
              title={t('Tambahkan lagu')}
              onClick={() => setMusicOpen(true)}
            >
              <Music2 size={21} />
            </button>
            <button
              className={'tool-button ' + (model.composePoll ? 'tool-active' : '')}
              title={t('Tambahkan polling')}
              onClick={() => model.setComposePoll(value => !value)}
            >
              <BarChart3 size={20} />
            </button>
            <button className="tool-button" title={t('Emoji')} onClick={() => model.setComposeText(value => value + ' 🙂')}>
              <Smile size={20} />
            </button>
            <SegmentedControl
              className="composer-privacy-segment"
              aria-label={t('Mode privasi postingan')}
              items={[
                { value: 'public', label: <span aria-label={t('Bagikan sebagai anonim')}><Eye size={18} /></span> },
                { value: 'anonymous', label: <span aria-label={t('Anonim aktif')}><EyeOff size={18} /></span> },
              ]}
              value={model.composeAnonymous ? 'anonymous' : 'public'}
              onValueChange={value => model.setComposeAnonymous(value === 'anonymous')}
            />
          </div>

          {model.composeMedia && (
            <div className="compose-image-preview">
              <img src={model.composeMedia} alt={t('Pratinjau lampiran')} />
              <button className="image-remove" onClick={() => model.setComposeMedia('')} aria-label={t('Hapus gambar')}>
                <X size={15} />
              </button>
            </div>
          )}

          {model.composePoll && (
            <div className="compose-poll">
              <input
                value={model.pollQuestion}
                onChange={event => model.setPollQuestion(event.target.value)}
                placeholder={t('Tulis pertanyaan polling')}
              />
              {model.pollOptions.map((option, index) => (
                <div key={index} className="poll-input-row">
                  <input
                    value={option}
                    onChange={event =>
                      model.setPollOptions(old => old.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)))
                    }
                    placeholder={t('Pilihan ') + (index + 1)}
                  />
                  {model.pollOptions.length > 2 && (
                    <button
                      className="icon-button quiet"
                      onClick={() => model.setPollOptions(old => old.filter((_, itemIndex) => index !== itemIndex))}
                      aria-label={t('Hapus pilihan')}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
              {model.pollOptions.length < 4 && (
                <button className="text-button" onClick={() => model.setPollOptions(old => [...old, ''])}>
                  <Plus size={14} />{t('Tambah pilihan')}
                </button>
              )}
            </div>
          )}

          {track && (
            <div className="compose-music">
              <PostMusic track={track} />
              <button type="button" className="icon-button quiet" onClick={() => model.setComposeTrackId('')} aria-label={t('Hapus lagu')}>
                <X size={16} />
              </button>
            </div>
          )}

          {musicOpen && (
            <MusicPicker
              selected={model.composeTrackId}
              onChoose={model.setComposeTrackId}
              onClose={() => setMusicOpen(false)}
            />
          )}

          <div className="composer-footer">
            <button
              className="icon-button quiet composer-post-options"
              aria-label={t('Opsi postingan')}
              title={t('Opsi postingan')}
              onClick={() => model.setToast(t('Pengaturan postingan'))}
            >
              <Settings2 size={19} />
            </button>
            <span className="char-count">{model.composeText.length}/1000</span>
            <button
              className="button button-primary"
              onClick={model.submitPost}
              disabled={!model.composeText.trim() && !model.composeMedia && !model.composePoll && !track}
            >
              {model.editingPostId ? t('Simpan perubahan') : t('Bagikan cerita')}
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  )
}