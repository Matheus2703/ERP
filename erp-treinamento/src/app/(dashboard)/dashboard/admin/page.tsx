import { getProductionOrders } from '@/features/production/queries'
import { getAllProfiles } from '@/features/auth/queries'
import { getCurrentProfile } from '@/features/auth/queries'
import { redirect } from 'next/navigation'
import { formatDate, getProductionStatusInfo, getRoleLabel, formatDuration } from '@/shared/lib/utils'

export default async function AdminPage() {
  const profile = await getCurrentProfile()
  if (!profile || profile.role !== 'admin') redirect('/dashboard')

  const orders = await getProductionOrders()
  const profiles = await getAllProfiles()

  const activeOrders = orders.filter(o => o.status === 'in_progress')
  const completedOrders = orders.filter(o => o.status === 'completed')

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '24px' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 700 }}>⚡ Administração</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', marginTop: '4px' }}>
          Visão geral do sistema e gerenciamento
        </p>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '16px',
        marginBottom: '32px',
      }}>
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>
            Usuários
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#8b5cf6' }}>
            {profiles.length}
          </div>
        </div>
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>
            Em Produção
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#3b82f6' }}>
            {activeOrders.length}
          </div>
        </div>
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>
            Concluídas
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#10b981' }}>
            {completedOrders.length}
          </div>
        </div>
        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '8px' }}>
            Total Ordens
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#f59e0b' }}>
            {orders.length}
          </div>
        </div>
      </div>

      {/* Users List */}
      <div className="glass-card" style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '17px', fontWeight: 600, marginBottom: '16px' }}>👥 Usuários Cadastrados</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {profiles.map((p) => (
            <div
              key={p.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px',
                background: 'rgba(30, 41, 59, 0.4)',
                borderRadius: '10px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '14px',
                  fontWeight: 700,
                }}>
                  {p.full_name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{p.full_name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                    {formatDate(p.created_at)}
                  </div>
                </div>
              </div>
              <span className={`badge ${p.role === 'admin' ? 'badge-info' : p.role === 'estoque' ? 'badge-warning' : 'badge-neutral'}`}>
                {getRoleLabel(p.role)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* All Orders */}
      <div className="glass-card">
        <h2 style={{ fontSize: '17px', fontWeight: 600, marginBottom: '16px' }}>📋 Todas as Ordens</h2>
        {orders.length === 0 ? (
          <p style={{ color: 'var(--color-text-muted)', textAlign: 'center', padding: '20px' }}>
            Nenhuma ordem encontrada
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {orders.map((order) => {
              const statusInfo = getProductionStatusInfo(order.status)
              return (
                <div
                  key={order.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    background: 'rgba(30, 41, 59, 0.4)',
                    borderRadius: '10px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '18px' }}>🔧</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px' }}>
                        {order.machine?.name}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                        {formatDate(order.created_at)} • Fase {order.current_phase_index}/9
                      </div>
                    </div>
                  </div>
                  <span className={`badge ${order.status === 'pending_materials' ? 'badge-warning' : order.status === 'in_progress' ? 'badge-info' : 'badge-success'}`}>
                    {statusInfo.label}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
