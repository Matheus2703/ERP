'use client'

import { useState } from 'react'
import { createProductionOrder } from '@/features/production/actions'
import type { Machine, Profile } from '@/types/database'
import { useRouter } from 'next/navigation'

interface Props {
  machines: Machine[]
  profile: Profile
}

export function NewProductionForm({ machines, profile }: Props) {
  const [selectedMachine, setSelectedMachine] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function handleCreate() {
    if (!selectedMachine) return
    setLoading(true)
    setError(null)

    const result = await createProductionOrder(selectedMachine, profile.id)

    if (result.error) {
      setError(result.error)
      setLoading(false)
    } else {
      router.push(`/dashboard/producao/${result.data?.id}`)
    }
  }

  return (
    <div>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '16px',
        marginBottom: '24px',
      }}>
        {machines.map((machine) => (
          <button
            key={machine.id}
            onClick={() => setSelectedMachine(machine.id)}
            style={{
              background: selectedMachine === machine.id
                ? 'linear-gradient(135deg, rgba(30, 64, 175, 0.3), rgba(59, 130, 246, 0.15))'
                : 'rgba(30, 41, 59, 0.5)',
              border: selectedMachine === machine.id
                ? '2px solid rgba(59, 130, 246, 0.5)'
                : '1px solid var(--color-border)',
              borderRadius: '14px',
              padding: '24px',
              textAlign: 'left',
              cursor: 'pointer',
              color: 'var(--color-text)',
              transition: 'all 0.2s ease',
            }}
          >
            <div style={{ fontSize: '32px', marginBottom: '12px' }}>🚜</div>
            <div style={{ fontWeight: 600, fontSize: '16px', marginBottom: '6px' }}>
              {machine.name}
            </div>
            <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
              {machine.description || 'Sem descrição'}
            </div>
            {selectedMachine === machine.id && (
              <div className="badge badge-info" style={{ marginTop: '12px' }}>
                ✓ Selecionada
              </div>
            )}
          </button>
        ))}
      </div>

      {machines.length === 0 && (
        <div className="glass-card" style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ fontSize: '40px', marginBottom: '12px' }}>⚠️</p>
          <p style={{ color: 'var(--color-text-muted)' }}>
            Nenhuma máquina cadastrada. Peça ao administrador para cadastrar.
          </p>
        </div>
      )}

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '10px',
          padding: '12px',
          color: '#fca5a5',
          fontSize: '13px',
          marginBottom: '16px',
        }}>
          {error}
        </div>
      )}

      <button
        onClick={handleCreate}
        disabled={!selectedMachine || loading}
        className="btn-primary"
        style={{ width: '100%', padding: '16px', fontSize: '15px' }}
      >
        {loading ? '⏳ Criando ordem...' : '🚀 Iniciar Produção'}
      </button>
    </div>
  )
}
