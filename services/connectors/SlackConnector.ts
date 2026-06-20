import type { PlatformConnector, ConnectorSummary, ConnectionStatus } from './types'
import type { MessageLog } from '../../types'

const SLACK_MESSAGES: MessageLog[] = [
  // Jordan Reyes (tm-001) — Critical: high after-hours frequency, high DM ratio, friction keywords
  { timestamp: '2026-06-19T22:30:00.000Z', channelType: 'dm',     content: 'Still blocked on this ticket, anyone?',               senderId: 'tm-001', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-19T23:15:00.000Z', channelType: 'dm',     content: 'Permissions still not working for the new env',        senderId: 'tm-001', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-18T21:45:00.000Z', channelType: 'dm',     content: "Can you review this before tomorrow? It's broken",     senderId: 'tm-001', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-18T22:00:00.000Z', channelType: 'dm',     content: 'Jira ticket still sitting there, no update',           senderId: 'tm-001', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-17T23:50:00.000Z', channelType: 'dm',     content: 'Going to be late again, have to finish this',          senderId: 'tm-001', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-17T14:00:00.000Z', channelType: 'public', content: 'Updated the design system components',                 senderId: 'tm-001', source: 'slack', channelName: 'design' },
  { timestamp: '2026-06-16T22:30:00.000Z', channelType: 'dm',     content: 'Access request still pending from last week',          senderId: 'tm-001', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-16T15:00:00.000Z', channelType: 'public', content: 'Posted the new mockups in Figma',                     senderId: 'tm-001', source: 'slack', channelName: 'design' },
  { timestamp: '2026-06-15T21:00:00.000Z', channelType: 'dm',     content: 'Login still broken on staging',                       senderId: 'tm-001', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-14T10:00:00.000Z', channelType: 'public', content: 'Shared the Q2 design review deck',                    senderId: 'tm-001', source: 'slack', channelName: 'general' },

  // Marcus Webb (tm-002) — High: high DM ratio, low public visibility
  { timestamp: '2026-06-19T10:00:00.000Z', channelType: 'dm',     content: "Can we handle this 1:1?",                             senderId: 'tm-002', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-18T11:30:00.000Z', channelType: 'dm',     content: "I'll send you details separately",                    senderId: 'tm-002', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-17T09:00:00.000Z', channelType: 'dm',     content: "Let's keep this offline for now",                     senderId: 'tm-002', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-16T14:00:00.000Z', channelType: 'dm',     content: 'Talk soon',                                           senderId: 'tm-002', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-15T10:00:00.000Z', channelType: 'public', content: 'Sprint planning notes in Confluence',                 senderId: 'tm-002', source: 'slack', channelName: 'product' },
  { timestamp: '2026-06-14T16:00:00.000Z', channelType: 'dm',     content: 'Wait — can you clarify before I escalate?',           senderId: 'tm-002', source: 'slack', channelName: 'Direct Messages' },

  // Priya Nair (tm-003) — Moderate: urgency language, mostly healthy
  { timestamp: '2026-06-19T17:45:00.000Z', channelType: 'public', content: 'This needs to go out tonight, tagging everyone',      senderId: 'tm-003', source: 'slack', channelName: 'engineering' },
  { timestamp: '2026-06-18T11:00:00.000Z', channelType: 'public', content: 'PR up for review — fast track if you can',            senderId: 'tm-003', source: 'slack', channelName: 'engineering' },
  { timestamp: '2026-06-17T14:30:00.000Z', channelType: 'public', content: 'Merged the auth refactor',                            senderId: 'tm-003', source: 'slack', channelName: 'engineering' },
  { timestamp: '2026-06-16T09:00:00.000Z', channelType: 'dm',     content: 'Is this blocked on your end or mine?',                senderId: 'tm-003', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-15T13:00:00.000Z', channelType: 'public', content: 'Shipped the new component library',                   senderId: 'tm-003', source: 'slack', channelName: 'engineering' },
]

export class SlackConnector implements PlatformConnector {
  readonly platform = 'slack' as const
  readonly displayName = 'Slack'
  readonly status: ConnectionStatus = 'simulated'

  async fetchMessages(_since?: Date): Promise<MessageLog[]> {
    // LIVE CONNECTION — replace this block with real Slack Web API calls:
    //
    // Prerequisites:
    //   1. Create a Slack App at https://api.slack.com/apps
    //   2. Under "OAuth & Permissions" add Bot Token Scopes:
    //        channels:history  channels:read  groups:history  im:history  users:read
    //   3. Install app to workspace → copy "Bot User OAuth Token"
    //   4. Set VITE_SLACK_BOT_TOKEN in .env.local
    //
    // Pull model (polling every N seconds):
    //   const { WebClient } = await import('@slack/web-api')
    //   const client = new WebClient(import.meta.env.VITE_SLACK_BOT_TOKEN)
    //   const channelList = await client.conversations.list({
    //     types: 'public_channel,private_channel,im',
    //   })
    //   const batches = await Promise.all(
    //     (channelList.channels ?? []).map(async ch => {
    //       const history = await client.conversations.history({
    //         channel: ch.id!,
    //         oldest: _since ? String(_since.getTime() / 1000) : undefined,
    //         limit: 200,
    //       })
    //       return (history.messages ?? []).map(m => ({
    //         timestamp: new Date(parseFloat(m.ts!) * 1000).toISOString(),
    //         channelType: (ch.is_im ? 'dm' : 'public') as 'dm' | 'public',
    //         content: m.text ?? '',
    //         senderId: m.user ?? '',
    //         source: 'slack' as const,
    //         channelName: ch.name ?? 'unknown',
    //       }))
    //     })
    //   )
    //   return batches.flat()
    //
    // Push model (real-time events):
    //   Enable Events API in your Slack App settings.
    //   Subscribe to: message.channels  message.groups  message.im
    //   Point Request URL at a Supabase Edge Function or server endpoint.

    return SLACK_MESSAGES
  }

  getSummary(): ConnectorSummary {
    return {
      platform: 'slack',
      displayName: 'Slack',
      status: 'simulated',
      messageCount: SLACK_MESSAGES.length,
      channels: ['#general', '#design', '#engineering', '#product'],
      lastSync: new Date().toISOString(),
      instructions: {
        authFlow: 'oauth2',
        requiredScopes: [
          'channels:history',
          'channels:read',
          'groups:history',
          'im:history',
          'users:read',
        ],
        apiEndpoints: [
          'https://slack.com/api/conversations.list',
          'https://slack.com/api/conversations.history',
        ],
        envVarNames: ['VITE_SLACK_BOT_TOKEN'],
      },
    }
  }
}
