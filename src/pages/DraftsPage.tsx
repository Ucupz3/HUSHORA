import { Clock3, FileText, PenLine, Plus, Trash2 } from 'lucide-react'
import type { AppModel } from '../appModel'
import { useT, useTimeLabel } from '../language'
import { getTrack } from '../music'
import type { Draft } from '../types'
import { PageHeader } from '../components/layout/PageHeader'
import { PageContentLoading } from '../components/Loading'
import { EmptyState } from '../components/ui'

export default function DraftsPage({ model }: { model: AppModel }) {
  const t = useT()
  const timeLabel = useTimeLabel()

  return (
    <>
      <PageHeader
        title={t('Draft')}
        action={
          <button className="button button-primary button-small" onClick={() => model.openComposer()}>
            <Plus size={15} />{t('Tulis')}
          </button>
        }
      />
      <p className="page-intro">{t('Cerita yang belum siap dibagikan. Draft hanya tersimpan di perangkat ini.')}</p>
      <PageContentLoading kind="drafts">
        {model.drafts.length ? (
          <div className="draft-list">
            {model.drafts.map((draft: Draft) => (
              <article className="draft-card" key={draft.id}>
                <div>
                  <span className="draft-time"><Clock3 size={13} />{timeLabel(draft.createdAt)}</span>
                  <p>{draft.content || getTrack(draft.musicId)?.title}</p>
                </div>
                <div className="draft-actions">
                  <button
                    className="button button-outline button-small"
                    onClick={() => {
                      model.openComposer(draft.content)
                      model.setComposeTrackId(draft.musicId || '')
                      model.removeDraft(draft.id)
                    }}
                  >
                    <PenLine size={14} />{t('Lanjutkan')}
                  </button>
                  <button className="icon-button quiet" aria-label={t('Hapus draft')} onClick={() => model.removeDraft(draft.id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState
            Icon={FileText}
            title={t('Belum ada draft')}
            copy={t('Simpan cerita yang belum siap dibagikan. Kamu bisa melanjutkannya kapan saja.')}
          />
        )}
      </PageContentLoading>
    </>
  )
}