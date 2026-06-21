import type { PlatformConnector, ConnectorSummary, ConnectionStatus } from './types'
import type { MessageLog } from '../../types'

const TEAMS_MESSAGES: MessageLog[] = [
  // Sam Kowalski (tm-005) — Moderate: some after-hours, reduced async participation
  { timestamp: '2026-06-19T19:30:00.000Z', channelType: 'dm',     content: 'Finishing the architecture doc tonight',              senderId: 'tm-005', source: 'teams', channelName: 'Chat' },
  { timestamp: '2026-06-18T10:00:00.000Z', channelType: 'public', content: "Sprint velocity down this week, let's discuss",       senderId: 'tm-005', source: 'teams', channelName: 'Engineering' },
  { timestamp: '2026-06-17T20:00:00.000Z', channelType: 'dm',     content: 'Can you take a look at the PR before standup?',      senderId: 'tm-005', source: 'teams', channelName: 'Chat' },
  { timestamp: '2026-06-16T11:00:00.000Z', channelType: 'public', content: 'Posted the Q2 technical roadmap',                    senderId: 'tm-005', source: 'teams', channelName: 'Engineering' },
  { timestamp: '2026-06-15T14:00:00.000Z', channelType: 'public', content: 'Updated runbooks for the deploy process',            senderId: 'tm-005', source: 'teams', channelName: 'Engineering' },
  { timestamp: '2026-06-14T09:00:00.000Z', channelType: 'dm',     content: 'Slow response from platform team — still waiting',   senderId: 'tm-005', source: 'teams', channelName: 'Chat' },

  // Dani Ortega (tm-004) — Low: normal hours, healthy public participation
  { timestamp: '2026-06-19T10:00:00.000Z', channelType: 'public', content: 'Research synthesis is ready for review',             senderId: 'tm-004', source: 'teams', channelName: 'Research' },
  { timestamp: '2026-06-18T14:30:00.000Z', channelType: 'public', content: 'User interviews scheduled for Thursday',             senderId: 'tm-004', source: 'teams', channelName: 'Research' },
  { timestamp: '2026-06-17T11:00:00.000Z', channelType: 'public', content: 'Shared the affinity map from last session',          senderId: 'tm-004', source: 'teams', channelName: 'Research' },
  { timestamp: '2026-06-16T15:00:00.000Z', channelType: 'public', content: 'Insights doc updated with latest findings',          senderId: 'tm-004', source: 'teams', channelName: 'General' },
  { timestamp: '2026-06-15T09:30:00.000Z', channelType: 'public', content: 'Presenting to stakeholders at 2pm today',           senderId: 'tm-004', source: 'teams', channelName: 'General' },
]

export class TeamsConnector implements PlatformConnector {
  readonly platform = 'teams' as const
  readonly displayName = 'Microsoft Teams'
  readonly status: ConnectionStatus = 'simulated'

  async fetchMessages(_since?: Date): Promise<MessageLog[]> {
    // LIVE CONNECTION — replace this block with real Microsoft Graph API calls:
    //
    // Prerequisites:
    //   1. Go to https://portal.azure.com → Azure Active Directory → App Registrations → New
    //   2. Under "API permissions" add Application permissions (NOT delegated):
    //        ChannelMessage.Read.All   Chat.Read.All   User.Read.All
    //   3. Click "Grant admin consent" — this requires your client's IT administrator.
    //      IT NOTE: Admin consent is a one-time step that must be performed by a
    //      Global Admin or Application Admin in the client's Azure AD tenant.
    //   4. Create a client secret under "Certificates & secrets"
    //   5. Set TEAMS_TENANT_ID, TEAMS_CLIENT_ID, TEAMS_CLIENT_SECRET in .env.local
    //      These must NOT use the VITE_ prefix — client secrets must never be exposed in the browser bundle.
    //      Auth token exchange must happen server-side (e.g. a Vercel Edge Function or API route).
    //
    // Pull model (polling):
    //   const tokenRes = await fetch(
    //     `https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`,
    //     { method: 'POST', body: new URLSearchParams({
    //         grant_type: 'client_credentials', client_id: clientId,
    //         client_secret: clientSecret, scope: 'https://graph.microsoft.com/.default'
    //     })}
    //   )
    //   const { access_token } = await tokenRes.json()
    //   const headers = { Authorization: `Bearer ${access_token}` }
    //   const teamsRes = await fetch('https://graph.microsoft.com/v1.0/teams', { headers })
    //   const teams = await teamsRes.json()
    //   // For each team → fetch channels → fetch messages
    //   // Map: createdDateTime → timestamp, chatType === 'oneOnOne' → 'dm', body.content → content (strip HTML)
    //
    // Push model (real-time):
    //   Use Graph Change Notifications: POST /v1.0/subscriptions
    //   resource: /teams/{teamId}/channels/{channelId}/messages
    //   notificationUrl: your webhook endpoint (must be HTTPS, reachable from Microsoft)

    return TEAMS_MESSAGES
  }

  getSummary(): ConnectorSummary {
    return {
      platform: 'teams',
      displayName: 'Microsoft Teams',
      status: 'simulated',
      messageCount: TEAMS_MESSAGES.length,
      channels: ['Engineering', 'Research', 'General', 'Chat'],
      lastSync: new Date().toISOString(),
      instructions: {
        authFlow: 'oauth2',
        requiredScopes: [
          'ChannelMessage.Read.All',
          'Chat.Read.All',
          'User.Read.All',
        ],
        apiEndpoints: [
          'https://graph.microsoft.com/v1.0/teams',
          'https://graph.microsoft.com/v1.0/teams/{teamId}/channels/{channelId}/messages',
        ],
        envVarNames: ['TEAMS_TENANT_ID', 'TEAMS_CLIENT_ID', 'TEAMS_CLIENT_SECRET'],
        itNotes: "Requires Azure AD App Registration with admin consent from the client's IT team. This is a one-time step before any API access is possible.",
      },
    }
  }
}
