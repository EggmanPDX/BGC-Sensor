import type { MessageLog } from '../../types'

export type PlatformSource = 'slack' | 'teams' | 'google'

export type ConnectionStatus = 'connected' | 'simulated' | 'disconnected' | 'error'

export interface ConnectionInstructions {
  authFlow: 'oauth2' | 'service-account' | 'api-key'
  requiredScopes: string[]
  apiEndpoints: string[]
  envVarNames: string[]
  itNotes?: string
}

export interface ConnectorSummary {
  platform: PlatformSource
  displayName: string
  status: ConnectionStatus
  messageCount: number
  channels: string[]
  lastSync: string
  instructions: ConnectionInstructions
}

export interface PlatformConnector {
  readonly platform: PlatformSource
  readonly displayName: string
  readonly status: ConnectionStatus
  fetchMessages(since?: Date): Promise<MessageLog[]>
  getSummary(): ConnectorSummary
}
