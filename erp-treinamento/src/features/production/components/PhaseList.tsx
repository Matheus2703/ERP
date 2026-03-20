'use client'

import { useState, useEffect, useCallback } from 'react'
import { startPhase, completePhase } from '@/features/production/actions'
import { useRouter } from 'next/navigation'
import type { ProductionPhase, Profile } from '@/types/database'
import { formatDuration, getPhaseStatusInfo } from '@/shared/lib/utils'

interface Props {
  phases: ProductionPhase[]
  profile: Profile
}

export function PhaseList({ phases, profile }: Props) {
  const router = useRouter()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {phases.map((phase) => (
        <PhaseCard
          key={phase.id}
          phase={phase}
          profile={profile}
          onUpdate={() => router.refresh()}
        />
      ))}
    </div>
  )
}

function PhaseCard({
  phase,
  profile,
  onUpdate,
}: {
  phase: ProductionPhase
  profile: Profile
  onUpdate: () => void
}) {
  const statusInfo = getPhaseStatusInfo(phase.status)
  const [loading, setLoading] = useState(false)

  async function handleStart() {
    setLoading(true)
    await startPhase(phase.id)
    onUpdate()
    setLoading(false)
  }

  async function handleComplete() {
    setLoading(true)
    await completePhase(phase.id, profile.id)
    onUpdate()
    setLoading(false)
  }

  return (
    <div className={`phase-card ${phase.status.replace('_', '-')}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <span style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: `${statusInfo.color}20`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '14px',
              fontWeight: 700,
              color: statusInfo.color,
            }}>
              {phase.phase_index}
            </span>
            <h3 style={{ fontSize: '16px', fontWeight: 600 }}>{phase.phase_name}</h3>
            <span
              className={`badge ${phase.status === 'locked' ? 'badge-neutral' : phase.status === 'ready' ? 'badge-warning' : phase.status === 'in_progress' ? 'badge-info' : 'badge-success'}`}
            >
              {statusInfo.label}
            </span>
          </div>

          <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '4px' }}>
            📍 {phase.location}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--color-text-muted)', lineHeight: 1.6 }}>
            📋 {phase.instructions}
          </div>

          {/* Timer ativo */}
          {phase.status === 'in_progress' && phase.started_at && (
            <LiveTimer startedAt={phase.started_at} />
          )}

          {/* Duração concluída */}
          {phase.status === 'completed' && phase.duration_seconds != null && (
            <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>⏱️ Tempo:</span>
              <span style={{ fontWeight: 600, color: '#10b981' }}>
                {formatDuration(phase.duration_seconds)}
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginLeft: '16px' }}>
          {phase.status === 'ready' && (
            <button onClick={handleStart} disabled={loading} className="btn-primary" style={{ padding: '10px 20px', fontSize: '13px' }}>
              {loading ? '⏳' : '▶️ Iniciar'}
            </button>
          )}
          {phase.status === 'in_progress' && (
            <button onClick={handleComplete} disabled={loading} className="btn-success" style={{ padding: '10px 20px', fontSize: '13px' }}>
              {loading ? '⏳' : '✅ Concluir'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

function LiveTimer({ startedAt }: { startedAt: string }) {
  const calculateElapsed = useCallback(() => {
    return Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000)
  }, [startedAt])

  const [elapsed, setElapsed] = useState(calculateElapsed())

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(calculateElapsed())
    }, 1000)
    return () => clearInterval(interval)
  }, [calculateElapsed])

  const hours = Math.floor(elapsed / 3600)
  const minutes = Math.floor((elapsed % 3600) / 60)
  const seconds = elapsed % 60

  return (
    <div style={{
      marginTop: '16px',
      padding: '16px',
      background: 'rgba(15, 23, 42, 0.6)',
      borderRadius: '12px',
      border: '1px solid rgba(59, 130, 246, 0.2)',
    }}>
      <div style={{ fontSize: '11px', color: 'var(--color-text-muted)', marginBottom: '8px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        ⏱️ Tempo Decorrido
      </div>
      <div className="timer-display">
        {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </div>
    </div>
  )
}
