import type { PlatformSource } from '../services/connectors/types'

export interface MemberMeta {
  name: string
  role: string
  avatar: string
  source: PlatformSource
}

export const MEMBER_REGISTRY: Record<string, MemberMeta> = {
  'tm-001': {
    name: 'Jordan Reyes',
    role: 'Senior Designer',
    avatar: 'JR',
    source: 'slack',
  },
  'tm-002': {
    name: 'Marcus Webb',
    role: 'Product Manager',
    avatar: 'MW',
    source: 'slack',
  },
  'tm-003': {
    name: 'Priya Nair',
    role: 'Frontend Engineer',
    avatar: 'PN',
    source: 'slack',
  },
  'tm-004': {
    name: 'Dani Ortega',
    role: 'UX Researcher',
    avatar: 'DO',
    source: 'teams',
  },
  'tm-005': {
    name: 'Sam Kowalski',
    role: 'Engineering Lead',
    avatar: 'SK',
    source: 'teams',
  },
  'tm-006': {
    name: 'Aisha Tremblay',
    role: 'Content Strategist',
    avatar: 'AT',
    source: 'google',
  },
}
