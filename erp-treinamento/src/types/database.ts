// Tipos do banco de dados Supabase
// Estes tipos refletem o schema SQL criado no Supabase

export type UserRole = 'admin' | 'estoque' | 'funcionario'
export type ProductionStatus = 'pending_materials' | 'in_progress' | 'completed'
export type MaterialsStatus = 'pending' | 'approved'
export type PhaseStatus = 'locked' | 'ready' | 'in_progress' | 'completed'

export interface Profile {
  id: string
  full_name: string
  role: UserRole
  created_at: string
}

export interface Machine {
  id: string
  name: string
  description: string | null
  image_url: string | null
  created_at: string
}

export interface ProductionOrder {
  id: string
  machine_id: string
  status: ProductionStatus
  current_phase_index: number
  started_by: string
  created_at: string
  completed_at: string | null
  // Joins
  machine?: Machine
  started_by_profile?: Profile
}

export interface MaterialsCheck {
  id: string
  production_order_id: string
  status: MaterialsStatus
  quantity_released: number | null
  notes: string | null
  checked_by: string | null
  checked_at: string | null
  // Joins
  production_order?: ProductionOrder
  checked_by_profile?: Profile
}

export interface ProductionPhase {
  id: string
  production_order_id: string
  phase_name: string
  phase_index: number
  location: string
  instructions: string
  status: PhaseStatus
  started_at: string | null
  completed_at: string | null
  duration_seconds: number | null
  completed_by: string | null
  // Joins
  production_order?: ProductionOrder
  completed_by_profile?: Profile
}

// Definição das 9 fases de produção
export const PRODUCTION_PHASES = [
  {
    index: 1,
    name: 'Corte',
    location: 'Setor de Corte - Galpão A',
    instructions: 'Realizar o corte das chapas e perfis metálicos conforme o projeto técnico da máquina. Verificar as dimensões com paquímetro e trena antes de prosseguir.',
  },
  {
    index: 2,
    name: 'Dobra',
    location: 'Setor de Dobra - Galpão A',
    instructions: 'Executar a dobra das peças cortadas utilizando a dobradeira hidráulica. Conferir ângulos e raios conforme o desenho técnico.',
  },
  {
    index: 3,
    name: 'Preparação de Materiais',
    location: 'Setor de Preparação - Galpão B',
    instructions: 'Limpar, esmerilhar e preparar todas as peças para soldagem. Remover rebarbas e aplicar anti-respingo nas áreas de junção.',
  },
  {
    index: 4,
    name: 'Soldagem',
    location: 'Setor de Soldagem - Galpão B',
    instructions: 'Soldar as peças conforme o gabarito de montagem. Utilizar processo MIG/MAG com gás de proteção. Verificar qualidade dos cordões de solda.',
  },
  {
    index: 5,
    name: 'Conformação Estrutural',
    location: 'Setor de Estrutura - Galpão B',
    instructions: 'Verificar alinhamento e esquadro da estrutura soldada. Realizar ajustes dimensionais e reforços estruturais conforme especificação.',
  },
  {
    index: 6,
    name: 'Usinagem de Precisão',
    location: 'Setor de Usinagem - Galpão C',
    instructions: 'Usinar furos, roscas e superfícies de encaixe com tolerâncias especificadas. Utilizar torno CNC e fresadora conforme roteiro de usinagem.',
  },
  {
    index: 7,
    name: 'Acabamento Mecânico',
    location: 'Setor de Acabamento - Galpão C',
    instructions: 'Realizar lixamento, polimento e ajuste final de todas as superfícies mecânicas. Verificar encaixes e movimentação de partes móveis.',
  },
  {
    index: 8,
    name: 'Pintura e Proteção Superficial',
    location: 'Cabine de Pintura - Galpão D',
    instructions: 'Aplicar primer anticorrosivo, seguido de pintura com tinta PU na cor especificada. Respeitar tempo de cura entre demãos. Aplicar proteção em partes cromadas.',
  },
  {
    index: 9,
    name: 'Montagem Final e Testes',
    location: 'Setor de Montagem - Galpão D',
    instructions: 'Montar todos os componentes (motor, sistema hidráulico, elétrico). Realizar testes de funcionamento, pressão hidráulica e sistema elétrico. Preencher checklist de qualidade.',
  },
] as const

// Tipos de linha do banco (sem joins)
interface ProfileRow {
  id: string
  full_name: string
  role: UserRole
  created_at: string
}

interface MachineRow {
  id: string
  name: string
  description: string | null
  image_url: string | null
  created_at: string
}

interface ProductionOrderRow {
  id: string
  machine_id: string
  status: ProductionStatus
  current_phase_index: number
  started_by: string
  created_at: string
  completed_at: string | null
}

interface MaterialsCheckRow {
  id: string
  production_order_id: string
  status: MaterialsStatus
  quantity_released: number | null
  notes: string | null
  checked_by: string | null
  checked_at: string | null
}

interface ProductionPhaseRow {
  id: string
  production_order_id: string
  phase_name: string
  phase_index: number
  location: string
  instructions: string
  status: PhaseStatus
  started_at: string | null
  completed_at: string | null
  duration_seconds: number | null
  completed_by: string | null
}

// Tipo para Database do Supabase
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: ProfileRow
        Insert: Omit<ProfileRow, 'created_at'> & { created_at?: string }
        Update: Partial<Omit<ProfileRow, 'id'>>
      }
      machines: {
        Row: MachineRow
        Insert: Omit<MachineRow, 'id' | 'created_at'> & { id?: string; created_at?: string }
        Update: Partial<Omit<MachineRow, 'id'>>
      }
      production_orders: {
        Row: ProductionOrderRow
        Insert: Omit<ProductionOrderRow, 'id' | 'created_at' | 'completed_at'> & { id?: string; created_at?: string; completed_at?: string | null }
        Update: Partial<Omit<ProductionOrderRow, 'id'>>
      }
      materials_check: {
        Row: MaterialsCheckRow
        Insert: Omit<MaterialsCheckRow, 'id'> & { id?: string }
        Update: Partial<Omit<MaterialsCheckRow, 'id'>>
      }
      production_phases: {
        Row: ProductionPhaseRow
        Insert: Omit<ProductionPhaseRow, 'id'> & { id?: string }
        Update: Partial<Omit<ProductionPhaseRow, 'id'>>
      }
    }
    Enums: {
      user_role: UserRole
      production_status: ProductionStatus
      materials_status: MaterialsStatus
      phase_status: PhaseStatus
    }
  }
}
