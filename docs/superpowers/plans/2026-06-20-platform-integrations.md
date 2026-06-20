# Platform Integrations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Slack / Teams / Google connector layer and an Integrations Panel so clients can see how Sensor plugs into their environment, with platform source attribution throughout the dashboard.

**Architecture:** Three `PlatformConnector` classes each return simulated `MessageLog[]` tagged with their source; a `SourceAggregator` merges them and exports a singleton used by both the analysis engine and the Integrations Panel. Existing scoring, AI alerts, and visualization are untouched — the only pipeline change is `generateDashboardData()` calling the aggregator instead of the dummy adapter directly, then enriching `TeamMember.source` from the resulting message tags.

**Tech Stack:** React 19, TypeScript 5.8, Vite 6.2, Tailwind CSS, vitest 2.x (new), Anthropic SDK (existing, untouched)

## Global Constraints

- All connectors return `status: 'simulated'` — no live API calls in the prototype
- No fake OAuth buttons or authentication UI
- Tailwind only for styling — no additional CSS or icon libraries
- TypeScript strict mode throughout
- All connector files must include real API path as commented-out code with explicit scope documentation
- Existing scoring, alert generation, and visualization components must not change behavior

---

## File Map

**New files:**
- `services/connectors/types.ts` — `PlatformConnector` interface, `ConnectionStatus`, `ConnectorSummary`, `ConnectionInstructions`
- `services/connectors/SlackConnector.ts` — Slack stub with simulated messages + live connection docs
- `services/connectors/TeamsConnector.ts` — Teams stub with simulated messages + live connection docs
- `services/connectors/GoogleConnector.ts` — Google stub with simulated messages + live connection docs
- `services/connectors/SourceAggregator.ts` — Merges connector outputs; exports singleton `aggregator`
- `data/memberRegistry.ts` — Maps `senderId` → `{ name, role, initials, source }`
- `components/IntegrationsPanel/index.tsx` — Right-side drawer listing ConnectorCards
- `components/IntegrationsPanel/ConnectorCard.tsx` — Per-platform status card with collapsible instructions
- `tests/connectors.test.ts` — Connector contract tests
- `tests/SourceAggregator.test.ts` — Aggregator merge + error isolation tests

**Modified files:**
- `types.ts` — add `source` to `MessageLog` and `TeamMember`; add `channelName?` to `MessageLog`
- `vite.config.ts` — add vitest test block
- `package.json` — add vitest dev dependency + test script
- `data/dummyDataAdapter.ts` — add `source: 'simulated'` to `adaptMember()` return
- `services/analysisEngine.ts` — `generateDashboardData()` becomes async, calls aggregator
- `App.tsx` — `isPanelOpen` state, Connections button, `IntegrationsPanel` render
- `components/TeamPulse.tsx` — platform source badge per member row
- `components/SentinelReportCard.tsx` — signal source footer on alert cards

---

### Task 1: Test Infrastructure + Type Foundations

**Files:**
- Modify: `vite.config.ts`
- Modify: `package.json`
- Modify: `types.ts`
- Modify: `data/dummyDataAdapter.ts`
- Create: `services/connectors/types.ts`

**Interfaces:**
- Produces: `PlatformSource`, `ConnectionStatus`, `ConnectionInstructions`, `ConnectorSummary`, `PlatformConnector` — consumed by Tasks 2–5

- [ ] **Step 1: Install vitest**

```bash
cd /Users/greggeiler/Projects/BGC/BGC_SENSOR
npm install --save-dev vitest
```

Expected: vitest appears in `package.json` devDependencies.

- [ ] **Step 2: Add test scripts to package.json**

In `package.json`, add to the `"scripts"` block:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 3: Configure vitest in vite.config.ts**

Replace the entire contents of `vite.config.ts` with:
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    globals: true,
    include: ['tests/**/*.test.ts'],
  },
})
```

- [ ] **Step 4: Create tests directory and verify vitest works**

```bash
mkdir -p tests
```

Create `tests/setup.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
describe('vitest setup', () => {
  it('works', () => { expect(1 + 1).toBe(2) })
})
```

Run:
```bash
npm test
```

Expected output: `✓ tests/setup.test.ts > vitest setup > works`

Delete `tests/setup.test.ts` after confirming.

- [ ] **Step 5: Create services/connectors/types.ts**

```ts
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
```

- [ ] **Step 6: Extend MessageLog and TeamMember in types.ts**

Open `types.ts`. Find the `MessageLog` interface and add two fields:
```ts
// Add inside MessageLog:
source: 'slack' | 'teams' | 'google' | 'simulated'
channelName?: string
```

Find the `TeamMember` interface and add one field:
```ts
// Add inside TeamMember:
source: 'slack' | 'teams' | 'google' | 'simulated'
```

- [ ] **Step 7: Fix dummyDataAdapter.ts — add source to adaptMember return**

Run:
```bash
npx tsc --noEmit 2>&1 | head -40
```

There will be errors in `data/dummyDataAdapter.ts` because `adaptMember()` now returns a `TeamMember` without the required `source` field. Open `data/dummyDataAdapter.ts`, find the object returned by `adaptMember()`, and add:
```ts
source: 'simulated' as const,
```

If any other file constructs a `MessageLog` or `TeamMember` literal, add the `source: 'simulated'` field there too.

- [ ] **Step 8: Verify TypeScript compiles clean**

```bash
npx tsc --noEmit
```

Expected: zero errors.

- [ ] **Step 9: Commit**

```bash
git add vite.config.ts package.json package-lock.json types.ts services/connectors/types.ts data/dummyDataAdapter.ts
git commit -m "feat: add connector types, extend MessageLog and TeamMember with source field, add vitest"
```

---

### Task 2: Member Registry

**Files:**
- Create: `data/memberRegistry.ts`

**Interfaces:**
- Produces: `MEMBER_REGISTRY` — `Record<senderId, { name, role, initials, source }>` — consumed by connectors (Task 3) and analysisEngine (Task 5)

The member registry maps the `senderId` strings that appear in connector `MessageLog[]` to the display metadata the dashboard needs. Connector messages use these IDs; the analysis engine uses the registry to enrich computed members with platform source.

- [ ] **Step 1: Check existing member IDs in sensorDummyData.ts**

Open `data/sensorDummyData.ts`. Find the `id` field on each member object. Note the exact string values — you will use these as keys in `MEMBER_REGISTRY`. If members don't have an explicit `id` field (just `name`), you will define IDs now and update the dummy data to match.

- [ ] **Step 2: Create data/memberRegistry.ts**

Replace `'member-jordan-reyes'` etc. with the actual IDs you found in Step 1:
```ts
import type { PlatformSource } from '../services/connectors/types'

export interface MemberMeta {
  name: string
  role: string
  initials: string
  source: PlatformSource
}

export const MEMBER_REGISTRY: Record<string, MemberMeta> = {
  'member-jordan-reyes': {
    name: 'Jordan Reyes',
    role: 'Senior Designer',
    initials: 'JR',
    source: 'slack',
  },
  'member-marcus-webb': {
    name: 'Marcus Webb',
    role: 'Product Manager',
    initials: 'MW',
    source: 'slack',
  },
  'member-priya-nair': {
    name: 'Priya Nair',
    role: 'Frontend Engineer',
    initials: 'PN',
    source: 'slack',
  },
  'member-sam-kowalski': {
    name: 'Sam Kowalski',
    role: 'Engineering Lead',
    initials: 'SK',
    source: 'teams',
  },
  'member-dani-ortega': {
    name: 'Dani Ortega',
    role: 'UX Researcher',
    initials: 'DO',
    source: 'teams',
  },
  'member-aisha-tremblay': {
    name: 'Aisha Tremblay',
    role: 'Content Strategist',
    initials: 'AT',
    source: 'google',
  },
}
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: zero errors.

- [ ] **Step 4: Commit**

```bash
git add data/memberRegistry.ts data/sensorDummyData.ts
git commit -m "feat: add member registry mapping senderIds to platform source"
```

---

### Task 3: Platform Connectors (Slack, Teams, Google)

**Files:**
- Create: `services/connectors/SlackConnector.ts`
- Create: `services/connectors/TeamsConnector.ts`
- Create: `services/connectors/GoogleConnector.ts`
- Create: `tests/connectors.test.ts`

**Interfaces:**
- Consumes: `PlatformConnector`, `ConnectorSummary` from `services/connectors/types.ts`; `MessageLog` from `types.ts`
- Produces: Three `PlatformConnector` implementations — consumed by `SourceAggregator` in Task 4

All three connectors follow the same structure: implement `PlatformConnector`, return simulated `MessageLog[]` for assigned members, document the real API path as commented-out code with explicit scope requirements.

Member assignments: Slack → Jordan Reyes, Marcus Webb, Priya Nair. Teams → Sam Kowalski, Dani Ortega. Google → Aisha Tremblay.

- [ ] **Step 1: Write failing connector tests**

Create `tests/connectors.test.ts`:
```ts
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
    expect(ids.every(id => ['member-jordan-reyes', 'member-marcus-webb', 'member-priya-nair'].includes(id))).toBe(true)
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
    expect(ids.every(id => ['member-sam-kowalski', 'member-dani-ortega'].includes(id))).toBe(true)
  })

  it('getSummary includes IT notes about admin consent', () => {
    const summary = connector.getSummary()
    expect(summary.instructions.itNotes).toBeTruthy()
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
    expect(ids.every(id => ['member-aisha-tremblay'].includes(id))).toBe(true)
  })
})
```

- [ ] **Step 2: Run tests — verify they fail**

```bash
npm test -- tests/connectors.test.ts
```

Expected: FAIL — "Cannot find module '../services/connectors/SlackConnector'"

- [ ] **Step 3: Create SlackConnector.ts**

```ts
import type { PlatformConnector, ConnectorSummary, ConnectionStatus } from './types'
import type { MessageLog } from '../../types'

const SLACK_MESSAGES: MessageLog[] = [
  // Jordan Reyes — Critical: high after-hours frequency, high DM ratio, friction keywords
  { timestamp: '2026-06-19T22:30:00.000Z', channelType: 'dm',     content: 'Still blocked on this ticket, anyone?',               senderId: 'member-jordan-reyes', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-19T23:15:00.000Z', channelType: 'dm',     content: 'Permissions still not working for the new env',        senderId: 'member-jordan-reyes', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-18T21:45:00.000Z', channelType: 'dm',     content: "Can you review this before tomorrow? It's broken",     senderId: 'member-jordan-reyes', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-18T22:00:00.000Z', channelType: 'dm',     content: 'Jira ticket still sitting there, no update',           senderId: 'member-jordan-reyes', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-17T23:50:00.000Z', channelType: 'dm',     content: 'Going to be late again, have to finish this',          senderId: 'member-jordan-reyes', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-17T14:00:00.000Z', channelType: 'public', content: 'Updated the design system components',                 senderId: 'member-jordan-reyes', source: 'slack', channelName: 'design' },
  { timestamp: '2026-06-16T22:30:00.000Z', channelType: 'dm',     content: 'Access request still pending from last week',          senderId: 'member-jordan-reyes', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-16T15:00:00.000Z', channelType: 'public', content: 'Posted the new mockups in Figma',                     senderId: 'member-jordan-reyes', source: 'slack', channelName: 'design' },
  { timestamp: '2026-06-15T21:00:00.000Z', channelType: 'dm',     content: 'Login still broken on staging',                       senderId: 'member-jordan-reyes', source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-14T10:00:00.000Z', channelType: 'public', content: 'Shared the Q2 design review deck',                    senderId: 'member-jordan-reyes', source: 'slack', channelName: 'general' },

  // Marcus Webb — High: high DM ratio, low public visibility
  { timestamp: '2026-06-19T10:00:00.000Z', channelType: 'dm',     content: "Can we handle this 1:1?",                             senderId: 'member-marcus-webb',   source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-18T11:30:00.000Z', channelType: 'dm',     content: "I'll send you details separately",                    senderId: 'member-marcus-webb',   source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-17T09:00:00.000Z', channelType: 'dm',     content: "Let's keep this offline for now",                     senderId: 'member-marcus-webb',   source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-16T14:00:00.000Z', channelType: 'dm',     content: 'Talk soon',                                           senderId: 'member-marcus-webb',   source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-15T10:00:00.000Z', channelType: 'public', content: 'Sprint planning notes in Confluence',                 senderId: 'member-marcus-webb',   source: 'slack', channelName: 'product' },
  { timestamp: '2026-06-14T16:00:00.000Z', channelType: 'dm',     content: 'Wait — can you clarify before I escalate?',           senderId: 'member-marcus-webb',   source: 'slack', channelName: 'Direct Messages' },

  // Priya Nair — Moderate: urgency language, mostly healthy
  { timestamp: '2026-06-19T17:45:00.000Z', channelType: 'public', content: 'This needs to go out tonight, tagging everyone',      senderId: 'member-priya-nair',    source: 'slack', channelName: 'engineering' },
  { timestamp: '2026-06-18T11:00:00.000Z', channelType: 'public', content: 'PR up for review — fast track if you can',            senderId: 'member-priya-nair',    source: 'slack', channelName: 'engineering' },
  { timestamp: '2026-06-17T14:30:00.000Z', channelType: 'public', content: 'Merged the auth refactor',                            senderId: 'member-priya-nair',    source: 'slack', channelName: 'engineering' },
  { timestamp: '2026-06-16T09:00:00.000Z', channelType: 'dm',     content: 'Is this blocked on your end or mine?',                senderId: 'member-priya-nair',    source: 'slack', channelName: 'Direct Messages' },
  { timestamp: '2026-06-15T13:00:00.000Z', channelType: 'public', content: 'Shipped the new component library',                   senderId: 'member-priya-nair',    source: 'slack', channelName: 'engineering' },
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
```

- [ ] **Step 4: Create TeamsConnector.ts**

```ts
import type { PlatformConnector, ConnectorSummary, ConnectionStatus } from './types'
import type { MessageLog } from '../../types'

const TEAMS_MESSAGES: MessageLog[] = [
  // Sam Kowalski — Moderate: some after-hours, reduced async participation
  { timestamp: '2026-06-19T19:30:00.000Z', channelType: 'dm',     content: 'Finishing the architecture doc tonight',              senderId: 'member-sam-kowalski', source: 'teams', channelName: 'Chat' },
  { timestamp: '2026-06-18T10:00:00.000Z', channelType: 'public', content: "Sprint velocity down this week, let's discuss",       senderId: 'member-sam-kowalski', source: 'teams', channelName: 'Engineering' },
  { timestamp: '2026-06-17T20:00:00.000Z', channelType: 'dm',     content: 'Can you take a look at the PR before standup?',      senderId: 'member-sam-kowalski', source: 'teams', channelName: 'Chat' },
  { timestamp: '2026-06-16T11:00:00.000Z', channelType: 'public', content: 'Posted the Q2 technical roadmap',                    senderId: 'member-sam-kowalski', source: 'teams', channelName: 'Engineering' },
  { timestamp: '2026-06-15T14:00:00.000Z', channelType: 'public', content: 'Updated runbooks for the deploy process',            senderId: 'member-sam-kowalski', source: 'teams', channelName: 'Engineering' },
  { timestamp: '2026-06-14T09:00:00.000Z', channelType: 'dm',     content: 'Slow response from platform team — still waiting',   senderId: 'member-sam-kowalski', source: 'teams', channelName: 'Chat' },

  // Dani Ortega — Low: normal hours, healthy public participation
  { timestamp: '2026-06-19T10:00:00.000Z', channelType: 'public', content: 'Research synthesis is ready for review',             senderId: 'member-dani-ortega',  source: 'teams', channelName: 'Research' },
  { timestamp: '2026-06-18T14:30:00.000Z', channelType: 'public', content: 'User interviews scheduled for Thursday',             senderId: 'member-dani-ortega',  source: 'teams', channelName: 'Research' },
  { timestamp: '2026-06-17T11:00:00.000Z', channelType: 'public', content: 'Shared the affinity map from last session',          senderId: 'member-dani-ortega',  source: 'teams', channelName: 'Research' },
  { timestamp: '2026-06-16T15:00:00.000Z', channelType: 'public', content: 'Insights doc updated with latest findings',          senderId: 'member-dani-ortega',  source: 'teams', channelName: 'General' },
  { timestamp: '2026-06-15T09:30:00.000Z', channelType: 'public', content: 'Presenting to stakeholders at 2pm today',           senderId: 'member-dani-ortega',  source: 'teams', channelName: 'General' },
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
    //   5. Set VITE_TEAMS_TENANT_ID, VITE_TEAMS_CLIENT_ID, VITE_TEAMS_CLIENT_SECRET in .env.local
    //      (For production, move auth to a server-side function — do not expose client secret in browser)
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
        envVarNames: ['VITE_TEAMS_TENANT_ID', 'VITE_TEAMS_CLIENT_ID', 'VITE_TEAMS_CLIENT_SECRET'],
        itNotes: "Requires Azure AD App Registration with admin consent from the client's IT team. This is a one-time step before any API access is possible.",
      },
    }
  }
}
```

- [ ] **Step 5: Create GoogleConnector.ts**

```ts
import type { PlatformConnector, ConnectorSummary, ConnectionStatus } from './types'
import type { MessageLog } from '../../types'

const GOOGLE_MESSAGES: MessageLog[] = [
  // Aisha Tremblay — Low: normal hours, healthy communication
  { timestamp: '2026-06-19T11:00:00.000Z', channelType: 'public', content: 'Content calendar for July is ready',                  senderId: 'member-aisha-tremblay', source: 'google', channelName: 'Content Team' },
  { timestamp: '2026-06-18T14:00:00.000Z', channelType: 'public', content: 'Draft blog post shared in Drive — needs review',      senderId: 'member-aisha-tremblay', source: 'google', channelName: 'Content Team' },
  { timestamp: '2026-06-17T10:30:00.000Z', channelType: 'public', content: 'SEO audit findings are in the shared doc',            senderId: 'member-aisha-tremblay', source: 'google', channelName: 'Marketing' },
  { timestamp: '2026-06-16T13:00:00.000Z', channelType: 'public', content: 'Published the case study — traffic looking good',     senderId: 'member-aisha-tremblay', source: 'google', channelName: 'Marketing' },
  { timestamp: '2026-06-15T09:00:00.000Z', channelType: 'dm',     content: 'Quick question about the brand guidelines',           senderId: 'member-aisha-tremblay', source: 'google', channelName: 'Direct Message' },
  { timestamp: '2026-06-14T14:30:00.000Z', channelType: 'public', content: 'Newsletter draft ready for Wednesday send',           senderId: 'member-aisha-tremblay', source: 'google', channelName: 'Content Team' },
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
```

- [ ] **Step 6: Run connector tests**

```bash
npm test -- tests/connectors.test.ts
```

Expected: All 11 tests pass.

- [ ] **Step 7: Commit**

```bash
git add services/connectors/SlackConnector.ts services/connectors/TeamsConnector.ts services/connectors/GoogleConnector.ts tests/connectors.test.ts
git commit -m "feat: add Slack, Teams, Google connector stubs with simulated data and live connection docs"
```

---

### Task 4: SourceAggregator

**Files:**
- Create: `services/connectors/SourceAggregator.ts`
- Create: `tests/SourceAggregator.test.ts`

**Interfaces:**
- Consumes: `PlatformConnector`, `ConnectorSummary` from `services/connectors/types.ts`; all three connectors
- Produces: `SourceAggregator` class + exported `aggregator` singleton — consumed by `analysisEngine.ts` (Task 5) and `IntegrationsPanel` (Task 6)

- [ ] **Step 1: Write failing SourceAggregator tests**

Create `tests/SourceAggregator.test.ts`:
```ts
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
```

- [ ] **Step 2: Run tests — verify they fail**

```bash
npm test -- tests/SourceAggregator.test.ts
```

Expected: FAIL — "Cannot find module '../services/connectors/SourceAggregator'"

- [ ] **Step 3: Create SourceAggregator.ts**

```ts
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
```

- [ ] **Step 4: Run all tests**

```bash
npm test
```

Expected: All 16 tests pass (11 connector + 5 aggregator).

- [ ] **Step 5: Commit**

```bash
git add services/connectors/SourceAggregator.ts tests/SourceAggregator.test.ts
git commit -m "feat: add SourceAggregator with error isolation and connector summaries"
```

---

### Task 5: Wire SourceAggregator into Analysis Engine

**Files:**
- Modify: `services/analysisEngine.ts`
- Modify: `App.tsx`

**Interfaces:**
- Consumes: `aggregator` from `services/connectors/SourceAggregator.ts`; `buildAnalysisMetrics` from `data/dummyDataAdapter.ts`
- Produces: `generateDashboardData()` — now `async Promise<DashboardData>`, enriches `TeamMember.source`

Strategy: `buildAnalysisMetrics()` continues supplying member display data and risk scores. `aggregator.fetchAll()` supplies source attribution. Members get their `source` field from which connector's messages contain their senderId.

- [ ] **Step 1: Open analysisEngine.ts and note the exact current generateDashboardData signature**

Read `services/analysisEngine.ts` fully. Note:
- What `generateDashboardData()` currently returns (sync or async, exact return type)
- How `buildAnalysisMetrics()` is called and what it returns
- Any other exports from this file that App.tsx or other files may rely on

- [ ] **Step 2: Add imports to analysisEngine.ts**

At the top of `services/analysisEngine.ts`, add:
```ts
import { aggregator } from './connectors/SourceAggregator'
import type { MessageLog } from '../types'
```

- [ ] **Step 3: Replace generateDashboardData with async version**

Find the entire `generateDashboardData` function and replace it:
```ts
export async function generateDashboardData(): Promise<DashboardData> {
  const [messages, base] = await Promise.all([
    aggregator.fetchAll(),
    Promise.resolve(buildAnalysisMetrics()),
  ])

  const memberSources = messages.reduce<Record<string, MessageLog['source']>>(
    (acc, msg) => { acc[msg.senderId] = msg.source; return acc },
    {}
  )

  return {
    ...base,
    metrics: {
      ...base.metrics,
      members: base.metrics.members.map(member => ({
        ...member,
        source: memberSources[member.id] ?? 'simulated',
      })),
    },
  }
}
```

- [ ] **Step 4: Update App.tsx to await generateDashboardData**

Open `App.tsx`. Find `runSensorCycle` (or equivalent). The call to `generateDashboardData()` must be awaited:
```ts
// Before:
const data = generateDashboardData()

// After:
const data = await generateDashboardData()
```

If `runSensorCycle` is not already `async`, make it `async`:
```ts
const runSensorCycle = async () => { ... }
```

- [ ] **Step 5: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: zero errors. Common issue: if `DashboardData` or `AnalysisMetrics` types don't match the spread — check that `base.metrics` has a `members` array and that `TeamMember` now has `source`.

- [ ] **Step 6: Start dev server and verify dashboard loads**

```bash
npm run dev
```

Dashboard loads with same data and layout. No console errors. The source enrichment is silent — it will become visible in Task 8 (badges).

- [ ] **Step 7: Commit**

```bash
git add services/analysisEngine.ts App.tsx
git commit -m "feat: generateDashboardData now async, enriches TeamMember.source from connector messages"
```

---

### Task 6: IntegrationsPanel Components

**Files:**
- Create: `components/IntegrationsPanel/ConnectorCard.tsx`
- Create: `components/IntegrationsPanel/index.tsx`

**Interfaces:**
- Consumes: `ConnectorSummary` from `services/connectors/types.ts`; `aggregator` singleton from `services/connectors/SourceAggregator.ts`
- Produces: `<IntegrationsPanel onClose>` — consumed by `App.tsx` in Task 7

- [ ] **Step 1: Create components/IntegrationsPanel/ConnectorCard.tsx**

```tsx
import { useState } from 'react'
import type { ConnectorSummary } from '../../services/connectors/types'

const STATUS_STYLES: Record<string, string> = {
  simulated:    'bg-amber-900/40 text-amber-300 border border-amber-700',
  connected:    'bg-emerald-900/40 text-emerald-300 border border-emerald-700',
  disconnected: 'bg-slate-700 text-slate-400 border border-slate-600',
  error:        'bg-red-900/40 text-red-300 border border-red-700',
}

const PLATFORM_ICON: Record<string, string>  = { slack: '#', teams: 'T', google: 'G' }
const PLATFORM_COLOR: Record<string, string> = {
  slack:  'text-purple-400',
  teams:  'text-blue-400',
  google: 'text-green-400',
}

interface ConnectorCardProps {
  summary: ConnectorSummary
}

export function ConnectorCard({ summary }: ConnectorCardProps) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-4 space-y-3">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`font-bold text-base ${PLATFORM_COLOR[summary.platform]}`}>
            {PLATFORM_ICON[summary.platform]}
          </span>
          <span className="text-white font-medium text-sm">{summary.displayName}</span>
        </div>
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_STYLES[summary.status]}`}>
          {summary.status}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
        <div>
          <span className="block text-slate-500 text-[10px] uppercase tracking-wide mb-0.5">Messages</span>
          <span className="text-white font-medium">{summary.messageCount}</span>
        </div>
        <div>
          <span className="block text-slate-500 text-[10px] uppercase tracking-wide mb-0.5">Last sync</span>
          <span className="text-white font-medium">
            {new Date(summary.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>

      {/* Channels */}
      <div>
        <span className="block text-slate-500 text-[10px] uppercase tracking-wide mb-1">Monitoring</span>
        <div className="flex flex-wrap gap-1">
          {summary.channels.map(ch => (
            <span key={ch} className="bg-white/5 border border-white/10 px-2 py-0.5 rounded text-[10px] text-slate-300">
              {ch}
            </span>
          ))}
        </div>
      </div>

      {/* How to connect toggle */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="text-[11px] text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1"
      >
        <span>{expanded ? '▲' : '▼'}</span>
        How to connect
      </button>

      {expanded && (
        <div className="space-y-3 border-t border-white/10 pt-3 text-xs">
          <div>
            <span className="text-slate-500 block mb-1 text-[10px] uppercase tracking-wide">Auth flow</span>
            <span className="text-slate-300 font-mono uppercase text-[10px] tracking-wider">
              {summary.instructions.authFlow}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block mb-1 text-[10px] uppercase tracking-wide">Required scopes</span>
            <ul className="space-y-0.5">
              {summary.instructions.requiredScopes.map(scope => (
                <li key={scope} className="text-slate-300 font-mono text-[10px] break-all">{scope}</li>
              ))}
            </ul>
          </div>

          <div>
            <span className="text-slate-500 block mb-1 text-[10px] uppercase tracking-wide">
              Env variable{summary.instructions.envVarNames.length > 1 ? 's' : ''}
            </span>
            {summary.instructions.envVarNames.map(v => (
              <span key={v} className="block text-amber-300 font-mono text-[10px]">{v}</span>
            ))}
          </div>

          {summary.instructions.itNotes && (
            <div className="bg-amber-900/20 border border-amber-800/40 rounded p-2 text-amber-200 text-[11px] leading-relaxed">
              ⚠ {summary.instructions.itNotes}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create components/IntegrationsPanel/index.tsx**

```tsx
import { aggregator } from '../../services/connectors/SourceAggregator'
import { ConnectorCard } from './ConnectorCard'

interface IntegrationsPanelProps {
  onClose: () => void
}

export function IntegrationsPanel({ onClose }: IntegrationsPanelProps) {
  const summaries = aggregator.getConnectorSummaries()

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Data Sources"
        className="fixed right-0 top-0 h-full w-96 bg-[#0a0f1e] border-l border-white/10 z-50 flex flex-col shadow-2xl"
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div>
            <h2 className="text-white font-semibold text-sm">Data Sources</h2>
            <p className="text-slate-500 text-xs mt-0.5">Platform integration status</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors text-lg leading-none"
            aria-label="Close panel"
          >
            ✕
          </button>
        </div>

        {/* Connector cards */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {summaries.map(summary => (
            <ConnectorCard key={summary.platform} summary={summary} />
          ))}
        </div>

        {/* Footer note */}
        <div className="px-5 py-4 border-t border-white/10">
          <p className="text-slate-600 text-[11px] leading-relaxed">
            All sources are currently in{' '}
            <span className="text-amber-400">Simulated</span> mode.
            Expand a source above for OAuth setup instructions to connect a live environment.
          </p>
        </div>
      </div>
    </>
  )
}
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: zero errors.

- [ ] **Step 4: Commit**

```bash
git add components/IntegrationsPanel/index.tsx components/IntegrationsPanel/ConnectorCard.tsx
git commit -m "feat: add IntegrationsPanel drawer and ConnectorCard with collapsible connection instructions"
```

---

### Task 7: Wire IntegrationsPanel into App.tsx

**Files:**
- Modify: `App.tsx`

**Interfaces:**
- Consumes: `<IntegrationsPanel>` from `components/IntegrationsPanel/index.tsx`

- [ ] **Step 1: Add import and state to App.tsx**

Open `App.tsx`. Add the import at the top:
```ts
import { IntegrationsPanel } from './components/IntegrationsPanel'
```

Add state alongside the existing state declarations:
```ts
const [isPanelOpen, setIsPanelOpen] = useState(false)
```

- [ ] **Step 2: Add Connections button to the header**

In the JSX, find the `<header>` element and the "Live Monitoring" status badge. Place the Connections button in the same flex container, next to the badge:

```tsx
<button
  onClick={() => setIsPanelOpen(true)}
  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white text-xs transition-colors"
>
  <span className="flex gap-0.5 items-center">
    <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
    <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
    <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span>
  </span>
  Connections
</button>
```

- [ ] **Step 3: Render IntegrationsPanel conditionally**

At the end of the component return, before the closing tag, add:
```tsx
{isPanelOpen && (
  <IntegrationsPanel onClose={() => setIsPanelOpen(false)} />
)}
```

- [ ] **Step 4: Verify in browser**

```bash
npm run dev
```

Checklist:
1. Dashboard loads normally — header has new "Connections" button with three colored dots
2. Click "Connections" — drawer slides in from the right
3. Three platform cards visible: Slack, Microsoft Teams, Google Workspace
4. Each card shows: Simulated badge, message count, last sync time, channel list
5. Click "How to connect" on Slack card — expands showing oauth2, scopes, env var name
6. Click "How to connect" on Teams card — expands showing IT warning about admin consent
7. Click backdrop or ✕ — drawer closes
8. Dashboard continues to update on the 60-second heartbeat with no errors

- [ ] **Step 5: Commit**

```bash
git add App.tsx
git commit -m "feat: wire IntegrationsPanel into App header via Connections button"
```

---

### Task 8: Source Attribution in TeamPulse

**Files:**
- Modify: `components/TeamPulse.tsx`

**Interfaces:**
- Consumes: `TeamMember.source` — populated by `generateDashboardData()` (Task 5)

Each member row gets a small colored platform badge next to their name indicating which system their signals came from.

- [ ] **Step 1: Open TeamPulse.tsx and locate member row rendering**

Read `components/TeamPulse.tsx`. Find the JSX that renders each row (look for where `member.name`, `member.initials`, or `member.role` appears in a list/table). Note the surrounding structure so you know exactly where to insert the badge.

- [ ] **Step 2: Add SOURCE_BADGE constant**

Near the top of the file (outside the component function), add:
```ts
const SOURCE_BADGE: Record<string, { label: string; className: string }> = {
  slack:     { label: '#', className: 'bg-purple-900/40 text-purple-300 border-purple-700' },
  teams:     { label: 'T', className: 'bg-blue-900/40 text-blue-300 border-blue-700' },
  google:    { label: 'G', className: 'bg-green-900/40 text-green-300 border-green-700' },
  simulated: { label: '~', className: 'bg-slate-700 text-slate-400 border-slate-600' },
}
```

- [ ] **Step 3: Add badge to member name in row JSX**

Find where `{member.name}` is rendered. Wrap it with a flex container and add the badge:
```tsx
<div className="flex items-center gap-1.5">
  <span>{member.name}</span>
  {(() => {
    const badge = SOURCE_BADGE[member.source ?? 'simulated']
    return (
      <span
        className={`inline-flex items-center justify-center w-4 h-4 rounded text-[9px] font-bold border ${badge.className}`}
        title={member.source ?? 'simulated'}
      >
        {badge.label}
      </span>
    )
  })()}
</div>
```

- [ ] **Step 4: Verify in browser**

```bash
npm run dev
```

Checklist:
1. TeamPulse shows each member's name with a colored badge to the right
2. Jordan Reyes, Marcus Webb, Priya Nair → purple `#` (Slack)
3. Sam Kowalski, Dani Ortega → blue `T` (Teams)
4. Aisha Tremblay → green `G` (Google)
5. Hover a badge — tooltip shows the platform name
6. No layout breakage or console errors

- [ ] **Step 5: Commit**

```bash
git add components/TeamPulse.tsx
git commit -m "feat: add platform source badge to TeamPulse member rows"
```

---

### Task 9: Source Attribution in AlertCards

**Files:**
- Modify: `components/SentinelReportCard.tsx`

**Interfaces:**
- Consumes: `aggregator` singleton from `services/connectors/SourceAggregator.ts`

Alert cards show a "Signal sources" footer listing which platforms contributed data to the analysis. Since alerts reference members by role (not name, by design), the footer shows all active connector platforms rather than per-member attribution.

- [ ] **Step 1: Open SentinelReportCard.tsx and locate the card wrapper**

Read `components/SentinelReportCard.tsx`. Find the outermost JSX element that wraps a single alert card. Note where the card's content ends — the source footer goes just before the closing tag.

- [ ] **Step 2: Add aggregator import**

At the top of `components/SentinelReportCard.tsx`:
```ts
import { aggregator } from '../services/connectors/SourceAggregator'
```

- [ ] **Step 3: Add signal source footer**

At the bottom of the card JSX (before the closing wrapper element):
```tsx
{/* Signal source footer */}
<div className="mt-3 pt-3 border-t border-white/5 flex items-center gap-2">
  <span className="text-slate-600 text-[10px] uppercase tracking-wide">Signal sources</span>
  <div className="flex gap-1">
    {aggregator.getConnectorSummaries().map(s => {
      const COLORS: Record<string, string> = {
        slack:  'bg-purple-900/40 text-purple-300 border-purple-700',
        teams:  'bg-blue-900/40 text-blue-300 border-blue-700',
        google: 'bg-green-900/40 text-green-300 border-green-700',
      }
      const ICONS: Record<string, string> = { slack: '#', teams: 'T', google: 'G' }
      return (
        <span
          key={s.platform}
          title={s.displayName}
          className={`inline-flex items-center justify-center w-4 h-4 rounded text-[9px] font-bold border ${COLORS[s.platform]}`}
        >
          {ICONS[s.platform]}
        </span>
      )
    })}
  </div>
</div>
```

- [ ] **Step 4: Run full test suite**

```bash
npm test
```

Expected: All 16 tests pass.

- [ ] **Step 5: Verify in browser**

```bash
npm run dev
```

Checklist:
1. Each alert card has a "Signal sources" line at the bottom with three colored badges
2. Hovering a badge shows the platform display name
3. Card height increases slightly — verify no cards are clipped or overflow their container
4. Alert scroll behavior still works if there are multiple cards

- [ ] **Step 6: Final commit**

```bash
git add components/SentinelReportCard.tsx
git commit -m "feat: add signal source attribution footer to alert cards"
```

---

## Done

After Task 9 completes, the Sensor prototype has:

1. **Connector architecture** — Three `PlatformConnector` classes with real OAuth scopes, API endpoints, and message mapping documented inline. A developer can read `SlackConnector.ts`, `TeamsConnector.ts`, or `GoogleConnector.ts` and understand exactly what's needed to go live.

2. **SourceAggregator** — Merges all connectors with error isolation. 16 tests passing.

3. **Integrations Panel** — Accessible from a "Connections" button in the header. Shows per-platform status, channels, message count, and a "How to connect" section with auth flow, scopes, env vars, and any IT prerequisites.

4. **Source attribution** — TeamPulse member rows and alert card footers show colored platform badges (purple `#` Slack, blue `T` Teams, green `G` Google).

**To go live on any platform:** open the connector file, uncomment the live API call block, add credentials to `.env.local`, change `status` to `'connected'`.
