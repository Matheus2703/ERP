'use server'

import { createClient } from '@/shared/lib/supabase/server'

export async function approveMaterials(
  materialCheckId: string,
  userId: string,
  quantity: number,
  notes?: string
) {
  const supabase = await createClient()

  // 1. Atualizar a conferência de materiais
  const { data: check, error: checkError } = await supabase
    .from('materials_check')
    .update({
      status: 'approved',
      quantity_released: quantity,
      notes: notes || null,
      checked_by: userId,
      checked_at: new Date().toISOString(),
    })
    .eq('id', materialCheckId)
    .select('production_order_id')
    .single()

  if (checkError || !check) {
    return { error: checkError?.message || 'Erro ao aprovar materiais' }
  }

  // 2. Atualizar status da ordem para em produção
  await supabase
    .from('production_orders')
    .update({
      status: 'in_progress',
      current_phase_index: 1,
    })
    .eq('id', check.production_order_id)

  // 3. Liberar a primeira fase (Corte)
  await supabase
    .from('production_phases')
    .update({ status: 'ready' })
    .eq('production_order_id', check.production_order_id)
    .eq('phase_index', 1)

  return { success: true }
}
