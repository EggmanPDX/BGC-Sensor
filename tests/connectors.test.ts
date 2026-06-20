import { describe, it, expect } from 'vitest'
import { SlackConnector } from '../services/connectors/SlackConnector'
import { TeamsConnector } from '../services/connectors/TeamsConnector'
import { GoogleConnector } from '../services/connectors/GoogleConnector'

describe('SlackConnector', () => {
  const connector = new SlackConnector()

  it('has platform: slack', () => {
    expect(connector.platform).toBe('slack')
  })

  it('has status: simulated', () => {
    expect(connector.status).toBe('simulated')
  })

  it('fetchMessages returns only slack-tagged messages', async () => {
    const messages = await connector.fetchMessages()
    expect(messages.length).toBeGreaterThan(0)
    expect(messages.every(m => m.source === 'slack')).toBe(true)
  })

  it('fetchMessages only returns Slack member senderIds', async () => {
    const messages = await connector.fetchMessages()
    const ids = [...new Set(messages.map(m => m.senderId))]
    expect(ids.every(id => ['tm-001', 'tm-002', 'tm-003'].includes(id))).toBe(true)
  })

  it('getSummary returns platform, simulated status, and non-empty scopes', () => {
    const summary = connector.getSummary()
    expect(summary.platform).toBe('slack')
    expect(summary.status).toBe('simulated')
    expect(summary.instructions.requiredScopes.length).toBeGreaterThan(0)
    expect(summary.instructions.envVarNames.length).toBeGreaterThan(0)
  })
})

describe('TeamsConnector', () => {
  const connector = new TeamsConnector()

  it('has platform: teams', () => {
    expect(connector.platform).toBe('teams')
  })

  it('fetchMessages returns only teams-tagged messages', async () => {
    const messages = await connector.fetchMessages()
    expect(messages.length).toBeGreaterThan(0)
    expect(messages.every(m => m.source === 'teams')).toBe(true)
  })

  it('fetchMessages only returns Teams member senderIds', async () => {
    const messages = await connector.fetchMessages()
    const ids = [...new Set(messages.map(m => m.senderId))]
    expect(ids.every(id => ['tm-005', 'tm-004'].includes(id))).toBe(true)
  })

  it('getSummary includes IT notes about admin consent', () => {
    const summary = connector.getSummary()
    expect(summary.instructions.itNotes).toBeTruthy()
  })

  it('has status: simulated', () => {
    expect(connector.status).toBe('simulated')
  })

  it('getSummary returns platform, simulated status, and non-empty scopes', () => {
    const summary = connector.getSummary()
    expect(summary.platform).toBe('teams')
    expect(summary.status).toBe('simulated')
    expect(summary.instructions.requiredScopes.length).toBeGreaterThan(0)
    expect(summary.instructions.envVarNames.length).toBeGreaterThan(0)
  })
})

describe('GoogleConnector', () => {
  const connector = new GoogleConnector()

  it('has platform: google', () => {
    expect(connector.platform).toBe('google')
  })

  it('fetchMessages returns only google-tagged messages', async () => {
    const messages = await connector.fetchMessages()
    expect(messages.length).toBeGreaterThan(0)
    expect(messages.every(m => m.source === 'google')).toBe(true)
  })

  it('fetchMessages only returns Google member senderIds', async () => {
    const messages = await connector.fetchMessages()
    const ids = [...new Set(messages.map(m => m.senderId))]
    expect(ids.every(id => ['tm-006'].includes(id))).toBe(true)
  })

  it('has status: simulated', () => {
    expect(connector.status).toBe('simulated')
  })

  it('getSummary returns platform, simulated status, and non-empty scopes', () => {
    const summary = connector.getSummary()
    expect(summary.platform).toBe('google')
    expect(summary.status).toBe('simulated')
    expect(summary.instructions.requiredScopes.length).toBeGreaterThan(0)
    expect(summary.instructions.envVarNames.length).toBeGreaterThan(0)
  })
})
