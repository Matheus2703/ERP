import { getProductionOrders } from '@/features/production/queries'
import { getProductionStatusInfo, formatDate } from '@/shared/lib/utils'
import Link from 'next/link'

export default async function ProducaoPage() {
  const orders = await getProductionOrders()

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700 }}>Produção</h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', marginTop: '4px' }}>
            Acompanhe todas as ordens de produção
          </p>
        </div>
        <Link href="/dashboard/producao/nova" className="btn-primary" style={{ textDecoration: 'none' }}>
          ➕ Nova Produção
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '60px' }}>
          <p style={{ fontSize: '48px', marginBottom: '16px' }}>🏭</p>
          <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>Nenhuma ordem encontrada</h3>
          <p style={{ color: 'var(--color-text-muted)', marginBottom: '20px' }}>
            Crie uma nova ordem de produção para começar
          </p>
          <Link href="/dashboard/producao/nova" className="btn-primary" style={{ textDecoration: 'none', display: 'inline-flex' }}>
            ➕ Criar Produção
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {orders.map((order) => {
            const statusInfo = getProductionStatusInfo(order.status)
            return (
              <Link
                key={order.id}
                href={`/dashboard/producao/${order.id}`}
                className="glass-card"
                style={{
                  textDecoration: 'none',
                  color: 'inherit',
                  padding: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transition: 'transform 0.2s, border-color 0.2s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: `linear-gradient(135deg, ${statusInfo.color}30, ${statusInfo.color}10)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '22px',
                  }}>
                    🔧
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '15px', marginBottom: '4px' }}>
                      {order.machine?.name || 'Máquina'}
                    </div>
                    <div style={{ display: 'flex', gap: '16px', fontSize: '12px', color: 'var(--color-text-muted)' }}>
                      <span>📅 {formatDate(order.created_at)}</span>
                      <span>👤 {order.started_by_profile?.full_name}</span>
                      <span>📍 Fase {order.current_phase_index}/9</span>
                    </div>
                  </div>
                </div>
                <span className={`badge ${order.status === 'pending_materials' ? 'badge-warning' : order.status === 'in_progress' ? 'badge-info' : 'badge-success'}`}>
                  {statusInfo.label}
                </span>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
