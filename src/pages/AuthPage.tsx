import { useState } from 'react'
import type { FormEvent } from 'react'
import { ChevronRight, LoaderCircle } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import type { AppModel } from '../appModel'
import { useT } from '../language'
import { Wordmark } from '../components/ui'
import { apiRequest, notifyAuthChanged } from '../lib/api'

export default function AuthPage({ mode, model }: { mode: 'signin' | 'signup'; model: AppModel }) {
  const t = useT()
  const navigate = useNavigate()
  const signup = mode === 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!email.includes('@') || password.length < 6) {
      model.setToast(t('Masukkan email yang valid dan kata sandi minimal 6 karakter'))
      return
    }

    setSubmitting(true)
    try {
      const result = await apiRequest<{ csrfToken: string }>(`/auth/${signup ? 'register' : 'login'}`, {
        method: 'POST',
        body: signup
          ? { name: name.trim(), email: email.trim(), password }
          : { email: email.trim(), password },
      })
      sessionStorage.setItem('unsaid:csrf-token', result.csrfToken)
      notifyAuthChanged()
      model.setToast(t(signup ? 'Akun berhasil dibuat' : 'Berhasil masuk'))
      navigate('/home')
    } catch (error) {
      model.setToast(error instanceof Error ? error.message : t('Tidak dapat terhubung ke server. Coba lagi.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <Link to="/" className="auth-brand"><Wordmark /></Link>
      <form className="auth-card" onSubmit={handleSubmit}>
        <span className="welcome-kicker">{signup ? t('MULAI DARI SINI') : t('SENANG KAMU KEMBALI')}</span>
        <h1>{signup ? t('Buat ruangmu.') : t('Masuk ke Unsaid.')}</h1>
        <p>{signup ? t('Satu tempat untuk cerita yang ingin kamu bagikan.') : t('Lanjutkan percakapan yang berarti.')}</p>
        {signup && (
          <label className="form-label">
            {t('Nama')}
            <input value={name} onChange={event => setName(event.target.value)} placeholder={t('Nama yang ingin ditampilkan')} required />
          </label>
        )}
        <label className="form-label">
          Email
          <input type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="nama@email.com" required />
        </label>
        <label className="form-label">
          {t('Kata sandi')}
          <input type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder={t('Minimal 6 karakter')} minLength={6} required />
        </label>
        <button className="button button-primary full-button" type="submit" disabled={submitting} aria-busy={submitting}>
          {submitting ? (
            <><LoaderCircle className="auth-submit-spinner" size={17} aria-hidden="true" />{t('Memproses…')}</>
          ) : (
            <>{signup ? t('Buat akun') : t('Masuk')}<ChevronRight size={16} /></>
          )}
        </button>
        <div className="auth-switch">
          {signup ? t('Sudah punya akun?') : t('Belum punya akun?')}{' '}
          <Link to={signup ? '/signin' : '/signup'}>{signup ? t('Masuk') : t('Daftar')}</Link>
        </div>
        <button type="button" className="demo-auth" onClick={() => navigate('/home')}>
          {t('Lanjutkan sebagai demo')}
        </button>
      </form>
      <p className="auth-note">{t('Masuk dan pendaftaran akun diproses secara aman oleh server.')}</p>
    </div>
  )
}
