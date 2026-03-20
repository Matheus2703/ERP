'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { logout } from '@/features/auth/actions'
import { getRoleLabel } from '@/shared/lib/utils'
import type { Profile } from '@/types/database'

interface Props {
  profile: Profile
}

export function DashboardSidebar({ profile }: Props) {
  const pathname = usePathname()

  const menuItems = getMenuItems(profile.role)

  return (
    <nav className="sidebar">
      {/* Logo / Brand */}
      <div style={{
        padding: '24px 20px',
        borderBottom: '1px solid var(--color-border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px',
            height: '40px',
            background: 'linear-gradient(135deg, #1e40af, #3b82f6)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
          }}>
            ⚙️
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '15px' }}>ERP Treinamento</div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>Produção</div>
          </div>
        </div>
      </div>

      {/* Menu */}
      <div style={{ flex: 1, padding: '16px 0', overflowY: 'auto' }}>
        <div style={{ padding: '0 20px', marginBottom: '8px' }}>
          <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Menu
          </span>
        </div>
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`sidebar-link ${pathname === item.href ? 'active' : ''}`}
          >
            <span style={{ fontSize: '18px' }}>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </div>

      {/* User info & logout */}
      <div style={{
        padding: '16px 20px',
        borderTop: '1px solid var(--color-border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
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
            {profile.full_name.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '13px', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {profile.full_name}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
              {getRoleLabel(profile.role)}
            </div>
          </div>
        </div>
        <form action={logout}>
          <button type="submit" className="btn-secondary" style={{ width: '100%', padding: '10px', fontSize: '13px' }}>
            🚪 Sair
          </button>
        </form>
      </div>
    </nav>
  )
}

function getMenuItems(role: string) {
  const common = [
    { href: '/dashboard', label: 'Painel', icon: '📊' },
  ]

  switch (role) {
    case 'admin':
      return [
        ...common,
        { href: '/dashboard/producao', label: 'Produção', icon: '🏭' },
        { href: '/dashboard/producao/nova', label: 'Nova Produção', icon: '➕' },
        { href: '/dashboard/estoque', label: 'Estoque', icon: '📦' },
        { href: '/dashboard/admin', label: 'Administração', icon: '⚡' },
      ]
    case 'estoque':
      return [
        ...common,
        { href: '/dashboard/estoque', label: 'Conferência', icon: '📦' },
      ]
    case 'funcionario':
      return [
        ...common,
        { href: '/dashboard/producao', label: 'Minhas Fases', icon: '🏭' },
        { href: '/dashboard/producao/nova', label: 'Nova Produção', icon: '➕' },
      ]
    default:
      return common
  }
}
