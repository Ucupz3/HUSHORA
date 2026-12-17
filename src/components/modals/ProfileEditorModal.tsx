import type { AppModel } from '../../appModel'
import { useT } from '../../language'
import { SwipeDismissGrip } from '../SwipeDismissGrip'
import { Avatar } from '../ui'

export function ProfileEditorModal({ model }: { model: AppModel }) {
  const t = useT()
  const interests = model.currentUser.interests ?? []

  return (
    <form
      className="profile-editor"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-editor-title"
      onSubmit={model.updateProfile}
    >
      <SwipeDismissGrip label={t('Tarik ke bawah untuk menutup')} onDismiss={() => model.setProfileModalOpen(false)} />
      <header className="modal-header profile-editor-header">
        <button type="button" className="profile-editor-cancel" onClick={() => model.setProfileModalOpen(false)}>
          {t('Batal')}
        </button>
        <h2 id="profile-editor-title">{t('Edit profil')}</h2>
        <button className="profile-editor-done" type="submit">{t('Simpan')}</button>
      </header>
      <div className="profile-edit-scroll">
        <div className="profile-edit-card">
          <div className="profile-edit-row profile-edit-name-row">
            <label className="profile-edit-field">
              {t('Nama')}
              <input
                autoComplete="name"
                maxLength={60}
                value={model.profileEdit.name}
                onChange={event => model.setProfileEdit(old => ({ ...old, name: event.target.value }))}
                required
              />
            </label>
            <Avatar user={model.currentUser} size="md" />
          </div>
          <label className="profile-edit-row profile-edit-field">
            {t('Username')}
            <span className="profile-username-input">
              <span aria-hidden="true">@</span>
              <input
                autoComplete="username"
                maxLength={30}
                pattern="[A-Za-z0-9._]+"
                value={model.profileEdit.username}
                onChange={event =>
                  model.setProfileEdit(old => ({ ...old, username: event.target.value.replace(/^@/, '') }))
                }
                required
              />
            </span>
          </label>
          <label className="profile-edit-row profile-edit-field">
            Bio
            <textarea
              rows={3}
              maxLength={160}
              value={model.profileEdit.bio}
              onChange={event => model.setProfileEdit(old => ({ ...old, bio: event.target.value }))}
            />
            <small>{t('Bio kamu bisa memuat hingga 160 karakter.')}</small>
          </label>
          <section className="profile-edit-row profile-edit-interests" aria-label={t('Minat')}>
            <strong>{t('Minat')}</strong>
            {interests.length ? (
              <div>{interests.map(interest => <span key={interest}>{interest}</span>)}</div>
            ) : (
              <p>{t('Topik yang kamu ikuti akan muncul di sini.')}</p>
            )}
          </section>
        </div>
      </div>
    </form>
  )
}