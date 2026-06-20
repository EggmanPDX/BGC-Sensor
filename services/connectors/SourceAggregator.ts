import type { PlatformConnector, ConnectorSummary } from './types'
import type { MessageLog } from '../../types'
import { SlackConnector } from './SlackConnector'
import { TeamsConnector } from './TeamsConnector'
import { GoogleConnector } from './GoogleConnector'

export class SourceAggregator {
  constructor(private readonly connectors: PlatformConnector[]) {}

  async fetchAll(since?: Date): Promise<MessageLog[]> {
    const results = await Promise.allSettled(
      this.connectors.map(c => c.fetchMessages(since))
    )
    const messages = results
      .filter((r): r is PromiseFulfilledResult<MessageLog[]> => r.status === 'fulfilled')
      .flatMap(r => r.value)
    return messages.sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    )
  }

  getConnectorSummaries(): ConnectorSummary[] {
    return this.connectors.map(c => c.getSummary())
  }
}

export const aggregator = new SourceAggregator([
  new SlackConnector(),
  new TeamsConnector(),
  new GoogleConnector(),
])
