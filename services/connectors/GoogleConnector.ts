import type { PlatformConnector, ConnectorSummary, ConnectionStatus } from './types'
import type { MessageLog } from '../../types'

const GOOGLE_MESSAGES: MessageLog[] = [
  // Aisha Tremblay (tm-006) — Low: normal hours, healthy communication
  { timestamp: '2026-06-19T11:00:00.000Z', channelType: 'public', content: 'Content calendar for July is ready',                  senderId: 'tm-006', source: 'google', channelName: 'Content Team' },
  { timestamp: '2026-06-18T14:00:00.000Z', channelType: 'public', content: 'Draft blog post shared in Drive — needs review',      senderId: 'tm-006', source: 'google', channelName: 'Content Team' },
  { timestamp: '2026-06-17T10:30:00.000Z', channelType: 'public', content: 'SEO audit findings are in the shared doc',            senderId: 'tm-006', source: 'google', channelName: 'Marketing' },
  { timestamp: '2026-06-16T13:00:00.000Z', channelType: 'public', content: 'Published the case study — traffic looking good',     senderId: 'tm-006', source: 'google', channelName: 'Marketing' },
  { timestamp: '2026-06-15T09:00:00.000Z', channelType: 'dm',     content: 'Quick question about the brand guidelines',           senderId: 'tm-006', source: 'google', channelName: 'Direct Message' },
  { timestamp: '2026-06-14T14:30:00.000Z', channelType: 'public', content: 'Newsletter draft ready for Wednesday send',           senderId: 'tm-006', source: 'google', channelName: 'Content Team' },
]

export class GoogleConnector implements PlatformConnector {
  readonly platform = 'google' as const
  readonly displayName = 'Google Workspace'
  readonly status: ConnectionStatus = 'simulated'

  async fetchMessages(_since?: Date): Promise<MessageLog[]> {
    // LIVE CONNECTION — replace this block with real Google Chat API calls:
    //
    // Prerequisites — Option A: Service Account (recommended for org-wide read access):
    //   1. Google Cloud Console → IAM → Service Accounts → Create service account
    //   2. Enable the "Google Chat API" on the Cloud project
    //   3. Grant Domain-Wide Delegation to the service account:
    //        Google Workspace Admin → Security → API Controls → Domain-Wide Delegation
    //        Add client ID with scopes:
    //          https://www.googleapis.com/auth/chat.messages.readonly
    //          https://www.googleapis.com/auth/chat.spaces.readonly
    //   4. Download the JSON key file → set VITE_GOOGLE_SERVICE_ACCOUNT_KEY_PATH in .env.local
    //      (For browser: proxy this through a Supabase Edge Function — do not ship key to browser)
    //
    // Prerequisites — Option B: OAuth 2.0 (per-user consent, simpler setup):
    //   1. Google Cloud Console → APIs & Services → Credentials → OAuth 2.0 Client ID
    //   2. Add scopes: chat.messages.readonly, chat.spaces.readonly
    //   3. Each user must individually authorize — no admin consent required
    //
    // Pull model (polling):
    //   const { google } = await import('googleapis')
    //   const auth = new google.auth.GoogleAuth({
    //     keyFile: process.env.GOOGLE_SERVICE_ACCOUNT_KEY_PATH,
    //     scopes: ['https://www.googleapis.com/auth/chat.messages.readonly',
    //              'https://www.googleapis.com/auth/chat.spaces.readonly'],
    //   })
    //   const chat = google.chat({ version: 'v1', auth })
    //   const spacesRes = await chat.spaces.list()
    //   const messages = await Promise.all(
    //     (spacesRes.data.spaces ?? []).map(async space => {
    //       const msgsRes = await chat.spaces.messages.list({ parent: space.name! })
    //       return (msgsRes.data.messages ?? []).map(m => ({
    //         timestamp: m.createTime ?? new Date().toISOString(),
    //         channelType: (m.space?.type === 'DM' ? 'dm' : 'public') as 'dm' | 'public',
    //         content: m.text ?? '',
    //         senderId: m.sender?.name?.split('/').pop() ?? '',
    //         source: 'google' as const,
    //         channelName: space.displayName ?? 'unknown',
    //       }))
    //     })
    //   )
    //   return messages.flat()
    //
    // Push model (real-time):
    //   Use Google Chat Events API subscriptions.
    //   POST to https://chat.googleapis.com/v1/spaces/{space}/subscriptions
    //   Requires a Google Cloud Pub/Sub topic or HTTP webhook endpoint.

    return GOOGLE_MESSAGES
  }

  getSummary(): ConnectorSummary {
    return {
      platform: 'google',
      displayName: 'Google Workspace',
      status: 'simulated',
      messageCount: GOOGLE_MESSAGES.length,
      channels: ['Content Team', 'Marketing', 'Direct Message'],
      lastSync: new Date().toISOString(),
      instructions: {
        authFlow: 'service-account',
        requiredScopes: [
          'https://www.googleapis.com/auth/chat.messages.readonly',
          'https://www.googleapis.com/auth/chat.spaces.readonly',
        ],
        apiEndpoints: [
          'https://chat.googleapis.com/v1/spaces',
          'https://chat.googleapis.com/v1/{space}/messages',
        ],
        envVarNames: ['VITE_GOOGLE_SERVICE_ACCOUNT_KEY_PATH'],
        itNotes: 'Requires Domain-Wide Delegation configured in Google Workspace Admin console. IT admin must authorize the service account client ID and scopes before any messages are readable.',
      },
    }
  }
}
