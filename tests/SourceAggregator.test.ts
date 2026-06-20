import { describe, it, expect } from 'vitest'
import { SourceAggregator } from '../services/connectors/SourceAggregator'
import type { PlatformConnector, ConnectorSummary } from '../services/connectors/types'
import type { MessageLog } from '../types'

const makeMsg = (senderId: string, source: MessageLog['source'], ts: string): MessageLog => ({
  timestamp: ts,
  channelType: 'public',
  content: 'test message',
  senderId,
  source,
  channelName: 'test',
})

const makeConnector = (platform: 'slack' | 'teams' | 'google', messages: MessageLog[]): PlatformConnector => ({
  platform,
  displayName: platform,
  status: 'simulated',
  fetchMessages: async () => messages,
  getSummary: (): ConnectorSummary => ({
    platform,
    displayName: platform,
    status: 'simulated',
    messageCount: messages.length,
    channels: [],
    lastSync: new Date().toISOString(),
    instructions: { authFlow: 'oauth2', requiredScopes: [], apiEndpoints: [], envVarNames: [] },
  }),
})

describe('SourceAggregator', () => {
  it('merges messages from all connectors', async () => {
    const agg = new SourceAggregator([
      makeConnector('slack',  [makeMsg('u1', 'slack',  '2026-06-19T10:00:00.000Z')]),
      makeConnector('teams',  [makeMsg('u2', 'teams',  '2026-06-19T11:00:00.000Z')]),
      makeConnector('google', [makeMsg('u3', 'google', '2026-06-19T12:00:00.000Z')]),
    ])
    const messages = await agg.fetchAll()
    expect(messages).toHaveLength(3)
    expect(new Set(messages.map(m => m.source))).toEqual(new Set(['slack', 'teams', 'google']))
  })

  it('sorts messages by timestamp ascending', async () => {
    const agg = new SourceAggregator([
      makeConnector('slack', [
        makeMsg('u1', 'slack', '2026-06-19T12:00:00.000Z'),
        makeMsg('u1', 'slack', '2026-06-19T09:00:00.000Z'),
      ]),
      makeConnector('teams', [makeMsg('u2', 'teams', '2026-06-19T10:00:00.000Z')]),
    ])
    const messages = await agg.fetchAll()
    const timestamps = messages.map(m => m.timestamp)
    expect(timestamps).toEqual([...timestamps].sort())
  })

  it('continues if one connector throws, returns other results', async () => {
    const broken: PlatformConnector = {
      ...makeConnector('teams', []),
      fetchMessages: async () => { throw new Error('API down') },
    }
    const agg = new SourceAggregator([
      makeConnector('slack', [makeMsg('u1', 'slack', '2026-06-19T10:00:00.000Z')]),
      broken,
    ])
    const messages = await agg.fetchAll()
    expect(messages).toHaveLength(1)
    expect(messages[0].source).toBe('slack')
  })

  it('returns empty array if all connectors fail', async () => {
    const broken = (p: 'slack' | 'teams'): PlatformConnector => ({
      ...makeConnector(p, []),
      fetchMessages: async () => { throw new Error('fail') },
    })
    const agg = new SourceAggregator([broken('slack'), broken('teams')])
    expect(await agg.fetchAll()).toHaveLength(0)
  })

  it('getConnectorSummaries returns one summary per connector', () => {
    const agg = new SourceAggregator([
      makeConnector('slack', []),
      makeConnector('teams', []),
    ])
    const summaries = agg.getConnectorSummaries()
    expect(summaries).toHaveLength(2)
    expect(summaries.map(s => s.platform)).toContain('slack')
    expect(summaries.map(s => s.platform)).toContain('teams')
  })
})
