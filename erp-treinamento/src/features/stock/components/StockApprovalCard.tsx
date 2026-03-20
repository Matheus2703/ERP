'use client'

import { useState } from 'react'
import { approveMaterials } from '@/features/stock/actions'
import type { MaterialsCheck, Profile } from '@/types/database'
import { useRouter } from 'next/navigation'

interface Props {
  check: MaterialsCheck
  profile: Profile
}

export function StockApprovalCard({ check, profile }: Props) {
  const [quantity, setQuantity] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function handleApprove() {
    if (!quantity || parseInt(quantity) <= 0) {
      setError('Informe uma quantidade válida')
      return
    }

    setLoading(true)
    setError(null)

    const result = await approveMaterials(
      check.id,
      profile.id,
      parseInt(quantity),
      notes
    )

    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      router.refresh()
    }
  }

  const order = check.production_order as any

  return (
    <div className="glass-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
        <div style={{
          width: '44px',
          height: '44px',
          borderRadius: '12px',
          background: 'rgba(245, 158, 11, 0.15)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '22px',
        }}>
          📦
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: '15px' }}>
            {order?.machine?.name || 'Máquina'}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
            Ordem: {check.production_order_id.slice(0, 8)}...
          </div>
        </div>
        <span className="badge badge-warning" style={{ marginLeft: 'auto' }}>
          Pendente
        </span>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
        <div style={{ flex: 1 }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '6px' }}>
            Quantidade de material liberado
          </label>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="input"
            placeholder="Ex: 100"
          />
        </div>
        <div style={{ flex: 1 }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: '6px' }}>
            Observações (opcional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="input"
            placeholder="Materiais conferidos"
          />
        </div>
      </div>

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '10px',
          padding: '10px',
          color: '#fca5a5',
          fontSize: '13px',
          marginBottom: '12px',
        }}>
          {error}
        </div>
      )}

      <button
        onClick={handleApprove}
        disabled={loading}
        className="btn-success"
        style={{ width: '100%' }}
      >
        {loading ? '⏳ Aprovando...' : '✅ Aprovar e Liberar Produção'}
      </button>
    </div>
  )
}
