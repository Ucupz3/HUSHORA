import { useState } from 'react'
import { Plus, Search, UsersRound } from 'lucide-react'
import type { AppModel } from '../appModel'
import { useT } from '../language'
import type { Community } from '../types'
import { AppTabs } from '../components/AppTabs'
import { CommunityCard } from '../components/community/CommunityCard'
import { CreateCommunityModal } from '../components/community/CreateCommunityModal'
import { PageHeader } from '../components/layout/PageHeader'
import { PageContentLoading } from '../components/Loading'
import { EmptyState } from '../components/ui'

export default function CommunitiesPage({ model }: { model: AppModel }) {
  const t = useT()
  const [tab, setTab] = useState('Untukmu')
  const list =
    tab === 'Diikuti'
      ? model.communities.filter(item => model.joinedIds.includes(item.id))
      : model.communities.filter(
          item =>
            !model.communityQuery ||
            (item.name + item.description + item.topic).toLowerCase().includes(model.communityQuery.toLowerCase()),
        )

  return (
    <>
      <PageHeader
        title={t('Komunitas')}
        action={
          <button
            className="icon-button quiet community-create-desktop"
            onClick={() => model.setCreateCommunityOpen(true)}
            aria-label={t('Buat komunitas')}
            title={t('Buat komunitas')}
          >
            <Plus size={19} />
          </button>
        }
      />
      <div className="discover-search community-search">
        <Search size={18} />
        <input
          value={model.communityQuery}
          onChange={event => model.setCommunityQuery(event.target.value)}
          placeholder={t('Cari komunitas')}
        />
      </div>
      <AppTabs
        label={t('Komunitas')}
        tabs={[
          'Untukmu',
          { value: 'Diikuti', label: <>{t('Diikuti')} <span className="following-count">{model.joinedIds.length}</span></> },
        ]}
        value={tab}
        onChange={setTab}
      >
        <PageContentLoading kind="communities">
          {list.length ? (
            <div className="community-grid">
              {list.map((community: Community) => <CommunityCard key={community.id} community={community} model={model} />)}
            </div>
          ) : (
            <EmptyState
              Icon={UsersRound}
              title={tab === 'Diikuti' ? t('Belum ada komunitas diikuti') : t('Tidak ada komunitas ditemukan')}
              copy={tab === 'Diikuti' ? t('Gabung ke ruang yang terasa cocok denganmu.') : t('Coba kata kunci lain.')}
            />
          )}
        </PageContentLoading>
      </AppTabs>
      {model.createCommunityOpen && (
        <CreateCommunityModal onClose={() => model.setCreateCommunityOpen(false)} onCreate={model.createCommunity} />
      )}
    </>
  )
}