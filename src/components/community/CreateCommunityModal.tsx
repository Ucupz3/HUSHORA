import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { X } from 'lucide-react'
import { useT } from '../../language'
import {
  communityColorChoices,
  communityIconChoices,
  communityIcons,
  communityMotifChoices,
} from '../../utils/communityVisuals'
import { AppTabs } from '../AppTabs'
import { SwipeDismissGrip } from '../SwipeDismissGrip'

function CommunityAppearancePicker({
  icon, color, cover, appearance,
  onAppearanceChange, onIconChange, onColorChange, onCoverChange,
}: {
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
  return (
    <AppTabs label={t('Tampilan')} tabs={['Ikon', 'Warna tema', 'Motif latar']} value={appearance} onChange={onAppearanceChange}>
      {appearance === 'Ikon' && (
        <fieldset className="community-choice community-selector-grid">
          <legend className="sr-only">{t('Ikon')}</legend>
          {communityIconChoices.map(({ id, label, Icon }) => (
            <label className="community-selector-option" key={id}>
              <input className="sr-only" type="radio" name="community-icon" value={id} checked={icon === id} onChange={() => onIconChange(id)} />
              <span className="community-selector-swatch community-icon-swatch"><Icon size={17} strokeWidth={1.9} aria-hidden="true" /></span>
              <span className="community-selector-label">{t(label)}</span>
            </label>
          ))}
        </fieldset>
      )}
      {appearance === 'Warna tema' && (
        <fieldset className="community-choice community-selector-grid">
          <legend className="sr-only">{t('Warna tema')}</legend>
          {communityColorChoices.map(choice => (
            <label className="community-selector-option" key={choice.id}>
              <input className="sr-only" type="radio" name="community-color" value={choice.id} checked={color === choice.id} onChange={() => onColorChange(choice.id)} />
              <span className="community-selector-swatch" style={{ backgroundColor: choice.color }} aria-hidden="true" />
              <span className="community-selector-label">{t(choice.label)}</span>
            </label>
          ))}
        </fieldset>
      )}
      {appearance === 'Motif latar' && (
        <fieldset className="community-choice community-motif-options">
          <legend className="sr-only">{t('Motif latar')}</legend>
          {communityMotifChoices.map(choice => (
            <label className="community-motif-choice" key={choice.id}>
              <input className="sr-only" type="radio" name="community-motif" value={choice.id} checked={cover === choice.id} onChange={() => onCoverChange(choice.id)} />
              <span className={'community-cover cover-color-' + color + ' ' + choice.id} aria-hidden="true" />
              <span>{t(choice.label)}</span>
            </label>
          ))}
        </fieldset>
      )}
    </AppTabs>
  )
}

export function CreateCommunityModal({ onClose, onCreate }: {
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

  return (
    <dialog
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
            />
          </section>
        </div>
        <footer className="community-create-footer">
          <button className="button button-primary" type="submit" disabled={!ready}>{t('Buat ruang')}</button>
        </footer>
      </form>
    </dialog>
  )
}