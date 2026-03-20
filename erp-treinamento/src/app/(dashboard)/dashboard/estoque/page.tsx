import { getPendingMaterialsChecks } from '@/features/production/queries'
import { getCurrentProfile } from '@/features/auth/queries'
import { redirect } from 'next/navigation'
import { StockApprovalCard } from '@/features/stock/components/StockApprovalCard'

export default async function EstoquePage() {
  const profile = await getCurrentProfile()
  if (!profile) redirect('/login')

  const pendingChecks = await getPendingMaterialsChecks()

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700 }}>📦 Conferência de Estoque</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', marginTop: '4px' }}>
          Verifique e aprove os materiais para as ordens de produção
        </p>
      </div>

      {pendingChecks.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px' }}>
          <p style={{ fontSize: '48px', marginBottom: '16px' }}>✅</p>
          <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>
            Nenhuma conferência pendente
          </h3>
          <p style={{ color: 'var(--color-text-muted)' }}>
            Todas as solicitações de materiais foram atendidas
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {pendingChecks.map((check) => (
            <StockApprovalCard
              key={check.id}
              check={check}
              profile={profile}
            />
          ))}
        </div>
      )}
    </div>
  )
}
