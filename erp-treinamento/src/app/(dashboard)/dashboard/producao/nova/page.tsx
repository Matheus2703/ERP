import { getMachines } from '@/features/production/queries'
import { getCurrentProfile } from '@/features/auth/queries'
import { NewProductionForm } from '@/features/production/components/NewProductionForm'
import { redirect } from 'next/navigation'

export default async function NovaProducaoPage() {
  const profile = await getCurrentProfile()
  if (!profile) redirect('/login')

  const machines = await getMachines()

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Nova Produção</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', marginTop: '4px' }}>
          Selecione a máquina para iniciar uma nova ordem de produção
        </p>
      </div>

      <NewProductionForm machines={machines} profile={profile} />
    </div>
  )
}
