import { createClient } from '@/shared/lib/supabase/server'
import type { ProductionOrder, ProductionPhase, Machine, MaterialsCheck } from '@/types/database'

export async function getMachines(): Promise<Machine[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('machines')
    .select('*')
    .order('name')

  return data || []
}

export async function getProductionOrders(): Promise<ProductionOrder[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('production_orders')
    .select('*, machine:machines(*), started_by_profile:profiles!started_by(*)')
    .order('created_at', { ascending: false })

  return (data as unknown as ProductionOrder[]) || []
}

export async function getProductionOrderById(id: string): Promise<ProductionOrder | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('production_orders')
    .select('*, machine:machines(*), started_by_profile:profiles!started_by(*)')
    .eq('id', id)
    .single()

  return (data as unknown as ProductionOrder) || null
}

export async function getPhasesByOrderId(orderId: string): Promise<ProductionPhase[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('production_phases')
    .select('*, completed_by_profile:profiles!production_phases_completed_by_fkey(*)')
    .eq('production_order_id', orderId)
    .order('phase_index')

  return (data as unknown as ProductionPhase[]) || []
}

export async function getActivePhaseForOrder(orderId: string): Promise<ProductionPhase | null> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('production_phases')
    .select('*')
    .eq('production_order_id', orderId)
    .in('status', ['ready', 'in_progress'])
    .order('phase_index')
    .limit(1)
    .single()

  return data || null
}

export async function getPendingMaterialsChecks(): Promise<MaterialsCheck[]> {
  const supabase = await createClient()
  const { data } = await supabase
    .from('materials_check')
    .select('*, production_order:production_orders(*, machine:machines(*))')
    .eq('status', 'pending')
    .order('production_order_id')

  return (data as unknown as MaterialsCheck[]) || []
}
