import { getProductionOrderById, getPhasesByOrderId } from '@/features/production/queries'
import { getCurrentProfile } from '@/features/auth/queries'
import { PhaseList } from '@/features/production/components/PhaseList'
import { getProductionStatusInfo, formatDate } from '@/shared/lib/utils'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'

export default async function ProducaoDetalhePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const profile = await getCurrentProfile()
  if (!profile) redirect('/login')

  const order = await getProductionOrderById(id)
  if (!order) notFound()

  const phases = await getPhasesByOrderId(id)
  const statusInfo = getProductionStatusInfo(order.status)

  const completedPhases = phases.filter(p => p.status === 'completed').length

  return (
    <div className="animate-fade-in">
      {/* Back button */}
      <Link
        href="/dashboard/producao"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: 'var(--color-text-muted)',
          textDecoration: 'none',
          fontSize: '13px',
          marginBottom: '16px',
        }}
      >
        ← Voltar para Produção
      </Link>

      {/* Order Header */}
      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '6px' }}>
              🔧 {order.machine?.name}
            </h1>
            <div style={{ display: 'flex', gap: '20px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
              <span>📅 Criada em {formatDate(order.created_at)}</span>
              <span>👤 {order.started_by_profile?.full_name}</span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span className={`badge ${order.status === 'pending_materials' ? 'badge-warning' : order.status === 'in_progress' ? 'badge-info' : 'badge-success'}`}>
              {statusInfo.label}
            </span>
            <div style={{ marginTop: '8px', fontSize: '13px', color: 'var(--color-text-muted)' }}>
              {completedPhases}/9 fases concluídas
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div style={{
          marginTop: '16px',
          height: '6px',
          background: 'rgba(51, 65, 85, 0.5)',
          borderRadius: '999px',
          overflow: 'hidden',
        }}>
          <div style={{
            height: '100%',
            width: `${(completedPhases / 9) * 100}%`,
            background: 'linear-gradient(90deg, #3b82f6, #10b981)',
            borderRadius: '999px',
            transition: 'width 0.5s ease',
          }} />
        </div>
      </div>

      {/* Warning for pending materials */}
      {order.status === 'pending_materials' && (
        <div style={{
          background: 'rgba(245, 158, 11, 0.1)',
          border: '1px solid rgba(245, 158, 11, 0.3)',
          borderRadius: '12px',
          padding: '16px 20px',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '14px',
        }}>
          <span style={{ fontSize: '24px' }}>⏳</span>
          <div>
            <div style={{ fontWeight: 600, color: '#fbbf24' }}>Aguardando conferência do estoque</div>
            <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginTop: '4px' }}>
              A equipe de estoque precisa aprovar os materiais antes de iniciar a produção.
            </div>
          </div>
        </div>
      )}

      {/* Phases */}
      <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Fases de Produção</h2>
      <PhaseList phases={phases} profile={profile} />
    </div>
  )
}
