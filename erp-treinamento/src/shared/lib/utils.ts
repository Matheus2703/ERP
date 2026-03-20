/**
 * Formata segundos em uma string legível (ex: "2h 15m 30s")
 */
export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60

  const parts: string[] = []
  if (h > 0) parts.push(`${h}h`)
  if (m > 0) parts.push(`${m}m`)
  if (s > 0 || parts.length === 0) parts.push(`${s}s`)

  return parts.join(' ')
}

/**
 * Formata uma data ISO para formato brasileiro
 */
export function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

/**
 * Retorna label e cor para o status de produção
 */
export function getProductionStatusInfo(status: string) {
  const map: Record<string, { label: string; color: string }> = {
    pending_materials: { label: 'Aguardando Material', color: '#f59e0b' },
    in_progress: { label: 'Em Produção', color: '#3b82f6' },
    completed: { label: 'Concluída', color: '#10b981' },
  }
  return map[status] || { label: status, color: '#6b7280' }
}

/**
 * Retorna label e cor para o status de fase
 */
export function getPhaseStatusInfo(status: string) {
  const map: Record<string, { label: string; color: string }> = {
    locked: { label: 'Bloqueada', color: '#6b7280' },
    ready: { label: 'Pronta', color: '#f59e0b' },
    in_progress: { label: 'Em Andamento', color: '#3b82f6' },
    completed: { label: 'Concluída', color: '#10b981' },
  }
  return map[status] || { label: status, color: '#6b7280' }
}

/**
 * Retorna label para a role do usuário 
 */
export function getRoleLabel(role: string): string {
  const map: Record<string, string> = {
    admin: 'Administrador',
    estoque: 'Estoque',
    funcionario: 'Funcionário',
  }
  return map[role] || role
}

/**
 * Classnames helper simples
 */
export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ')
}
