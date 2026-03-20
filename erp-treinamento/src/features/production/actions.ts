'use server'

import { createClient } from '@/shared/lib/supabase/server'
import { PRODUCTION_PHASES } from '@/types/database'

export async function createProductionOrder(machineId: string, userId: string) {
  const supabase = await createClient()

  // 1. Criar a ordem de produção
  const { data: order, error: orderError } = await supabase
    .from('production_orders')
    .insert({
      machine_id: machineId,
      started_by: userId,
      status: 'pending_materials',
      current_phase_index: 0,
    })
    .select()
    .single()

  if (orderError || !order) {
    return { error: orderError?.message || 'Erro ao criar ordem de produção' }
  }

  // 2. Criar a conferência de materiais (pendente)
  const { error: matError } = await supabase
    .from('materials_check')
    .insert({
      production_order_id: order.id,
      status: 'pending',
    })

  if (matError) {
    return { error: matError.message }
  }

  // 3. Criar as 9 fases (todas locked)
  const phases = PRODUCTION_PHASES.map((phase) => ({
    production_order_id: order.id,
    phase_name: phase.name,
    phase_index: phase.index,
    location: phase.location,
    instructions: phase.instructions,
    status: 'locked' as const,
  }))

  const { error: phasesError } = await supabase
    .from('production_phases')
    .insert(phases)

  if (phasesError) {
    return { error: phasesError.message }
  }

  return { data: order }
}

export async function startPhase(phaseId: string) {
  const supabase = await createClient()

  const { error } = await supabase
    .from('production_phases')
    .update({
      status: 'in_progress',
      started_at: new Date().toISOString(),
    })
    .eq('id', phaseId)
    .eq('status', 'ready')

  if (error) {
    return { error: error.message }
  }

  return { success: true }
}

export async function completePhase(phaseId: string, userId: string) {
  const supabase = await createClient()

  // 1. Buscar a fase atual
  const { data: phase, error: fetchError } = await supabase
    .from('production_phases')
    .select('*')
    .eq('id', phaseId)
    .single()

  if (fetchError || !phase) {
    return { error: 'Fase não encontrada' }
  }

  // 2. Calcular duração
  const startedAt = new Date(phase.started_at!).getTime()
  const now = Date.now()
  const durationSeconds = Math.floor((now - startedAt) / 1000)

  // 3. Marcar fase como concluída
  const { error: updateError } = await supabase
    .from('production_phases')
    .update({
      status: 'completed',
      completed_at: new Date().toISOString(),
      duration_seconds: durationSeconds,
      completed_by: userId,
    })
    .eq('id', phaseId)

  if (updateError) {
    return { error: updateError.message }
  }

  // 4. Verificar se há próxima fase e liberá-la
  const nextIndex = phase.phase_index + 1

  if (nextIndex <= 9) {
    await supabase
      .from('production_phases')
      .update({ status: 'ready' })
      .eq('production_order_id', phase.production_order_id)
      .eq('phase_index', nextIndex)

    // Atualizar o current_phase_index da ordem
    await supabase
      .from('production_orders')
      .update({ current_phase_index: nextIndex })
      .eq('id', phase.production_order_id)
  } else {
    // Última fase concluída - marcar ordem como completa
    await supabase
      .from('production_orders')
      .update({
        status: 'completed',
        completed_at: new Date().toISOString(),
        current_phase_index: 9,
      })
      .eq('id', phase.production_order_id)
  }

  return { success: true }
}
