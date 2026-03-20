import { getCurrentProfile } from '@/features/auth/queries'
import { getProductionOrders } from '@/features/production/queries'
import { getProductionStatusInfo, formatDate } from '@/shared/lib/utils'
import Link from 'next/link'

export default async function DashboardPage() {
  const profile = await getCurrentProfile()
  const orders = await getProductionOrders()

  const activeOrders = orders.filter(o => o.status === 'in_progress')
  const pendingOrders = orders.filter(o => o.status === 'pending_materials')
  const completedOrders = orders.filter(o => o.status === 'completed')

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{
          fontSize: '28px',
          fontWeight: 700,
          background: 'linear-gradient(135deg, #e2e8f0, #f8fafc)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          Olá, {profile?.full_name} 👋
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '14px', marginTop: '4px' }}>
          Bem-vindo ao painel de controle de produção
        </p>
      </div>

      {/* Stats Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '32px',
      }}>
        <StatCard
          icon="⏳"
          label="Aguardando Material"
          value={pendingOrders.length}
          color="#f59e0b"
        />
        <StatCard
          icon="🏭"
          label="Em Produção"
          value={activeOrders.length}
          color="#3b82f6"
        />
        <StatCard
          icon="✅"
          label="Concluídas"
          value={completedOrders.length}
          color="#10b981"
        />
        <StatCard
          icon="📋"
          label="Total de Ordens"
          value={orders.length}
          color="#8b5cf6"
        />
      </div>

      {/* Recent Orders */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 600 }}>Ordens Recentes</h2>
          <Link href="/dashboard/producao" className="btn-secondary" style={{ padding: '8px 16px', fontSize: '12px', textDecoration: 'none' }}>
            Ver Todas →
          </Link>
        </div>

        {orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--color-text-muted)' }}>
            <p style={{ fontSize: '40px', marginBottom: '12px' }}>📋</p>
            <p>Nenhuma ordem de produção ainda</p>
            <Link href="/dashboard/producao/nova" className="btn-primary" style={{ marginTop: '16px', textDecoration: 'none', display: 'inline-flex' }}>
              ➕ Criar Nova Produção
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {orders.slice(0, 5).map((order) => {
              const statusInfo = getProductionStatusInfo(order.status)
              return (
                <Link
                  key={order.id}
                  href={`/dashboard/producao/${order.id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    background: 'rgba(30, 41, 59, 0.4)',
                    borderRadius: '10px',
                    textDecoration: 'none',
                    color: 'inherit',
                    transition: 'background 0.2s',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '20px' }}>🔧</span>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px' }}>
                        {order.machine?.name || 'Máquina'}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                        {formatDate(order.created_at)}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`badge ${order.status === 'pending_materials' ? 'badge-warning' : order.status === 'in_progress' ? 'badge-info' : 'badge-success'}`}
                  >
                    {statusInfo.label}
                  </span>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, color }: { icon: string; label: string; value: number; color: string }) {
  return (
    <div className="glass-card" style={{ padding: '20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
        <span style={{ fontSize: '24px' }}>{icon}</span>
        <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </span>
      </div>
      <div style={{ fontSize: '32px', fontWeight: 700, color }}>
        {value}
      </div>
    </div>
  )
}
