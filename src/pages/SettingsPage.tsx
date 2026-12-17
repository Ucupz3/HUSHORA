import { useState } from 'react'
import type { ReactNode } from 'react'
import { SegmentedControl, Slider } from 'glisse'
import {
  Bell,
  Check,
  ChevronRight,
  CircleHelp,
  FileText,
  LogOut,
  MessageCircle,
  Plus,
  Settings2,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { primaryColors } from '../appearance'
import type { AppModel } from '../appModel'
import { useT } from '../language'
import { localUnsaidRepository } from '../repositories/unsaidRepository'
import type { User } from '../types'
import { PageHeader } from '../components/layout/PageHeader'
import { ChoiceBar, LanguageDropdown } from '../components/ReaderControls'
import { Avatar, Wordmark } from '../components/ui'
import { apiRequest, notifyAuthChanged } from '../lib/api'

function SettingsGroup({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="settings-group">
      <div className="settings-group-heading">
        <div>
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      </div>
      <div className="settings-group-body">{children}</div>
    </section>
  )
}

function SettingsRow({ icon, title, description, onClick, to, destructive = false }: {
  icon: ReactNode
  title: string
  description: string
  onClick?: () => void
  to?: string
  destructive?: boolean
}) {
  const content = (
    <>
      <span className={'settings-row-icon ' + (destructive ? 'settings-danger' : '')}>{icon}</span>
      <span className="settings-row-copy">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      <ChevronRight size={16} />
    </>
  )
  return to ? (
    <Link to={to} className={'settings-row ' + (destructive ? 'settings-row-danger' : '')}>{content}</Link>
  ) : (
    <button className={'settings-row ' + (destructive ? 'settings-row-danger' : '')} onClick={onClick}>{content}</button>
  )
}

function ModerationRow({ user, label, onRestore }: { user?: User; label: string; onRestore: () => void }) {
  const t = useT()
  if (!user) return null
  return (
    <div className="moderation-row">
      <Avatar user={user} size="sm" />
      <span>
        <strong>{user.name}</strong>
        <small>@{user.username} · {label}</small>
      </span>
      <button className="button button-outline button-small" onClick={onRestore}>{t('Pulihkan')}</button>
    </div>
  )
}

export default function SettingsPage({ model }: { model: AppModel }) {
  const t = useT()
  const [activeCategory, setActiveCategory] = useState('preferensi')
  const logout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' })
    } catch {
      // Clear local session UI even when the server session has already expired.
    }
    sessionStorage.removeItem('unsaid:csrf-token')
    notifyAuthChanged()
  }
  const categories = [
    { id: 'preferensi', label: t('Preferensi'), hint: t('Tampilan dan bahasa'), Icon: Settings2 },
    { id: 'privasi', label: t('Akun & privasi'), hint: t('Kontrol dan keamanan'), Icon: ShieldCheck },
    { id: 'penyimpanan', label: t('Penyimpanan'), hint: t('Draft dan data lokal'), Icon: FileText },
    { id: 'bantuan', label: t('Bantuan'), hint: t('Aplikasi dan dukungan'), Icon: CircleHelp },
  ]

  const resetDemoData = () => {
    if (!window.confirm(t('Hapus semua perubahan lokal dan kembalikan Unsaid ke data contoh?'))) return
    localUnsaidRepository.resetDemoData()
    window.location.reload()
  }

  return (
    <>
      <PageHeader title={t('Pengaturan')} />
      <div className="settings-layout">
        <nav className="settings-nav" aria-label={t('Kategori pengaturan')}>
          <span className="settings-nav-label">{t('Pengaturan')}</span>
          {categories.map(({ id, label, hint, Icon }) => (
            <button
              key={id}
              type="button"
              className={'settings-nav-item ' + (activeCategory === id ? 'settings-nav-item-active' : '')}
              aria-current={activeCategory === id ? 'page' : undefined}
              onClick={() => setActiveCategory(id)}
            >
              <Icon size={18} />
              <span><strong>{label}</strong><small>{hint}</small></span>
              <ChevronRight size={16} />
            </button>
          ))}
        </nav>

        <div className="settings-main">
          <div className="settings-panels" data-active={activeCategory}>
            <section className="settings-panel" data-category="preferensi">
              <SettingsGroup title={t('Tampilan')} description={t('Pilih suasana yang paling nyaman untuk membaca.')}>
                <div className="reading-settings">
                  <h4>{t('Ukuran teks cerita')}</h4>
                  <ChoiceBar
                    label={t('Ukuran teks cerita')}
                    choices={['Standar', 'Besar', 'Ekstra', 'Custom']}
                    value={model.readingSize}
                    onChange={model.setReadingSize}
                  />
                  {model.readingSize === 'Custom' && (
                    <div className="reading-custom-control">
                      <div className="reading-custom-heading">
                        <span>{t('Ukuran khusus')}</span>
                        <output>{model.readingCustomSize} px</output>
                      </div>
                      <Slider
                        className="reading-font-slider"
                        aria-label={t('Ukuran teks khusus')}
                        min={14}
                        max={28}
                        step={1}
                        value={model.readingCustomSize}
                        onValueChange={model.setReadingCustomSize}
                      />
                      <div className="reading-custom-range" aria-hidden="true">
                        <span>14 px</span>
                        <span>28 px</span>
                      </div>
                    </div>
                  )}
                  <p className="reading-sample">Kadang pengen ke coffee shop sendirian. Cuma pengen duduk aja.</p>
                </div>
                <fieldset className="primary-palette">
                  <legend>{t('Warna utama')}</legend>
                  <SegmentedControl
                    className="settings-palette-segment"
                    aria-label={t('Warna utama')}
                    items={primaryColors.map(color => ({
                      value: color.id,
                      label: (
                        <span className="palette-choice" title={t(color.label)} aria-label={t(color.label)}>
                          <i style={{ backgroundColor: color.solid }} />
                          {model.primaryColor === color.id && <Check size={12} />}
                        </span>
                      ),
                    }))}
                    value={model.primaryColor}
                    onValueChange={model.setPrimaryColor}
                  />
                </fieldset>
              </SettingsGroup>

              <SettingsGroup title={t('Bahasa')} description={t('Pilih bahasa untuk menu dan navigasi Unsaid.')}>
                <div className="settings-language-row">
                  <span className="settings-row-icon"><MessageCircle size={18} /></span>
                  <span className="settings-row-copy">
                    <strong>{t('Bahasa antarmuka')}</strong>
                    <small>{t('Bahasa pilihanmu tersimpan di perangkat ini.')}</small>
                  </span>
                  <LanguageDropdown />
                </div>
              </SettingsGroup>
            </section>

            <section className="settings-panel" data-category="privasi">
              <SettingsGroup title={t('Akun & privasi')} description={t('Kendalikan bagaimana kamu hadir dan berinteraksi.')}>
                <SettingsRow
                  icon={<ShieldCheck size={18} />}
                  title={t('Privasi dan keamanan')}
                  description={t('Kontrol akun, blokir, dan siapa yang bisa membalas.')}
                  onClick={() => model.setToast(t('Pengaturan privasi akun demo tersedia secara lokal.'))}
                />
                <SettingsRow
                  icon={<Bell size={18} />}
                  title={t('Notifikasi')}
                  description={t('Atur jenis aktivitas yang ingin kamu lihat.')}
                  onClick={() => model.setToast(t('Preferensi notifikasi tersimpan untuk akun demo.'))}
                />
              </SettingsGroup>

              {(model.mutedIds.length > 0 || model.blockedIds.length > 0) && (
                <section className="settings-group moderation-group">
                  <div className="settings-group-heading">
                    <div>
                      <h3>{t('Akun yang dikelola')}</h3>
                      <p>{t('Ubah daftar senyap atau blokir di perangkat ini.')}</p>
                    </div>
                  </div>
                  <div className="moderation-list">
                    {model.mutedIds.map(id => (
                      <ModerationRow
                        key={'muted-' + id}
                        user={model.usersById[id]}
                        label={t('Disenyapkan')}
                        onRestore={() => model.unmuteAuthor(id)}
                      />
                    ))}
                    {model.blockedIds.map(id => (
                      <ModerationRow
                        key={'blocked-' + id}
                        user={model.usersById[id]}
                        label={t('Diblokir')}
                        onRestore={() => model.unblockAuthor(id)}
                      />
                    ))}
                  </div>
                </section>
              )}
            </section>

            <section className="settings-panel" data-category="penyimpanan">
              <SettingsGroup title={t('Data lokal')} description={t('Data mock disimpan di browser ini dan tidak dikirim ke server.')}>
                <SettingsRow
                  icon={<FileText size={18} />}
                  title={t('Draft cerita')}
                  description={model.drafts.length + t(' draft tersimpan')}
                  to="/drafts"
                />
                <SettingsRow
                  icon={<Trash2 size={18} />}
                  title={t('Hapus data demo')}
                  description={t('Reset aktivitas dan cerita lokal ke data awal.')}
                  destructive
                  onClick={resetDemoData}
                />
              </SettingsGroup>
            </section>

            <section className="settings-panel" data-category="bantuan">
              <SettingsGroup title={t('Aplikasi & bantuan')} description={t('Info aplikasi dan cara mendapatkan bantuan.')}>
                <SettingsRow
                  icon={<Plus size={18} />}
                  title={t('Pasang aplikasi')}
                  description={model.installAvailable ? t('Tambahkan Unsaid ke perangkatmu.') : t('Pasang Unsaid di layar utama untuk akses cepat.')}
                  onClick={model.installApp}
                />
                <SettingsRow
                  icon={<CircleHelp size={18} />}
                  title={t('Pusat bantuan')}
                  description={t('Pedoman komunitas dan cara menggunakan Unsaid.')}
                  onClick={() => model.setToast(t('Pedoman komunitas: berbagi dengan jujur, merespons dengan hormat.'))}
                />
              </SettingsGroup>
              <div className="settings-bottom">
                <Wordmark compact />
                <span>Unsaid 1.0 · LangitKode.id Studio</span>
                <button type="button" onClick={() => void logout()}><LogOut size={14} />{t('Keluar akun')}</button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  )
}
