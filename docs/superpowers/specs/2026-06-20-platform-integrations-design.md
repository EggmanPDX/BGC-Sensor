# Platform Integrations Design
**Date:** 2026-06-20  
**Project:** BGC_SENSOR  
**Status:** Approved

---

## Context

BGC_SENSOR is an always-on team health monitoring dashboard. It ingests a stream of communication signals (messages, timestamps, channel types), runs behavioral scoring, and surfaces AI-generated leadership interventions on a 60-second heartbeat.

The prototype currently runs on simulated dummy data. The goal of this spec is to build the integration layer so the app can credibly connect to the three platforms client teams commonly run: **Slack**, **Microsoft Teams (M365)**, and **Google Workspace (Google Chat)**. The prototype remains simulated — no live API calls are made — but the architecture is honest enough that a client's technical team can read the code and understand exactly what's required to go live.

---

## Goals

1. Introduce a `PlatformConnector` interface that all three platform adapters implement.
2. Build stub connectors for Slack, Teams, and Google — each with the real OAuth scopes, API endpoints, and message mapping documented inline.
3. Wire a `SourceAggregator` into the existing `generateDashboardData()` function, replacing the direct dummy adapter call.
4. Extend `MessageLog` with a `source` field so signal data carries its origin through the full pipeline.
5. Add an **Integrations Panel** (drawer, triggered from the header) showing per-platform status, data summary, and connection instructions.
6. Add **source attribution** to the TeamPulse member rows and Alert cards in the main dashboard.

---

## Non-Goals

- No live API calls in the prototype.
- No fake OAuth flow or mock authentication UI.
- No changes to the scoring logic, AI alert generation, or visualization components.

---

## Architecture

### Current Flow
```
sensorDummyData → dummyDataAdapter → generateDashboardData() → UI
```

### New Flow
```
SlackConnector ─┐
TeamsConnector ─┼→ SourceAggregator → generateDashboardData() → UI
GoogleConnector ┘
```

The `SourceAggregator` calls all connectors in parallel (`Promise.allSettled`), merges results into a single sorted `MessageLog[]`, and passes them to the existing analysis engine. Connector failures are isolated — if one errors, the others still contribute.

`generateDashboardData()` in `analysisEngine.ts` is the only function that changes behavior. Everything downstream (score calculation, alert generation, rendering) is untouched.

---

## Type Changes

### `MessageLog` (extends existing)
```ts
interface MessageLog {
  timestamp: string
  channelType: 'public' | 'dm'
  content: string
  senderId: string
  // New fields
  source: 'slack' | 'teams' | 'google' | 'simulated'
  channelName?: string
}
```

### New Types (`services/connectors/types.ts`)
```ts
type ConnectionStatus = 'connected' | 'simulated' | 'disconnected' | 'error'

interface ConnectionInstructions {
  authFlow: 'oauth2' | 'service-account' | 'api-key'
  requiredScopes: string[]
  apiEndpoints: string[]
  envVarName: string
  notes: string
}

interface ConnectorSummary {
  platform: 'slack' | 'teams' | 'google'
  displayName: string
  status: ConnectionStatus
  messageCount: number
  channels: string[]
  lastSync: string
  instructions: ConnectionInstructions
}

interface PlatformConnector {
  readonly platform: 'slack' | 'teams' | 'google'
  readonly displayName: string
  readonly status: ConnectionStatus
  fetchMessages(since?: Date): Promise<MessageLog[]>
  getSummary(): ConnectorSummary
}
```

---

## Connector Specifications

### `SlackConnector`

**File:** `services/connectors/SlackConnector.ts`

**Prototype behavior:** Returns the Slack-assigned slice of dummy data (Jordan Reyes, Marcus Webb, Priya Nair). Status: `simulated`.

**Live connection path:**
- Auth: Slack OAuth 2.0 Bot Token
- Required scopes: `channels:history`, `channels:read`, `groups:history`, `im:history`, `users:read`
- API: Slack Web API
  - Pull model: `conversations.list` → `conversations.history` per channel
  - Push model: Slack Events API — subscribe to `message.channels`, `message.groups`
- Credential: `SLACK_BOT_TOKEN` in `.env.local`

**Message mapping:**
| Slack field | MessageLog field |
|---|---|
| `ts` | `timestamp` |
| `channel_type` (`channel` / `im`) | `channelType` (`public` / `dm`) |
| `text` | `content` |
| `user` | `senderId` |
| Static: `'slack'` | `source` |
| Channel name from `conversations.list` | `channelName` |

---

### `TeamsConnector`

**File:** `services/connectors/TeamsConnector.ts`

**Prototype behavior:** Returns the Teams-assigned slice of dummy data (Sam Kowalski, Dani Ortega). Status: `simulated`.

**Live connection path:**
- Auth: Azure AD App Registration with admin consent (IT involvement required on client side)
- Required permissions: `ChannelMessage.Read.All`, `Chat.Read.All`, `User.Read.All`
- API: Microsoft Graph API
  - Pull: `GET /teams/{teamId}/channels/{channelId}/messages`
  - Push: Graph Change Notifications (webhook subscriptions to `/teams/{id}/channels/{id}/messages`)
- Credential: `TEAMS_TENANT_ID`, `TEAMS_CLIENT_ID`, `TEAMS_CLIENT_SECRET` in `.env.local`

**Message mapping:**
| Graph API field | MessageLog field |
|---|---|
| `createdDateTime` | `timestamp` |
| `chatType` (`channel` / `oneOnOne`) | `channelType` (`public` / `dm`) |
| `body.content` (strip HTML) | `content` |
| `from.user.id` | `senderId` |
| Static: `'teams'` | `source` |
| Channel `displayName` | `channelName` |

**Note:** The admin consent step (approving the Azure AD app) is the primary IT dependency on the client side. Document this clearly in the connection instructions panel.

---

### `GoogleConnector`

**File:** `services/connectors/GoogleConnector.ts`

**Prototype behavior:** Returns the Google-assigned slice of dummy data (Aisha Tremblay). Status: `simulated`.

**Live connection path:**
- Auth: Google OAuth 2.0 — Service Account (recommended for org-wide access) or User OAuth
- Required scopes: `https://www.googleapis.com/auth/chat.messages.readonly`, `https://www.googleapis.com/auth/chat.spaces.readonly`
- API: Google Chat API
  - Pull: `spaces.messages.list` per space
  - Push: Google Chat Events API subscriptions
- Credential: `GOOGLE_SERVICE_ACCOUNT_KEY` (JSON path) in `.env.local`

**Message mapping:**
| Google Chat field | MessageLog field |
|---|---|
| `createTime` | `timestamp` |
| `space.type` (`ROOM` / `DM`) | `channelType` (`public` / `dm`) |
| `text` | `content` |
| `sender.name` (extract user ID) | `senderId` |
| Static: `'google'` | `source` |
| `space.displayName` | `channelName` |

---

### `SourceAggregator`

**File:** `services/connectors/SourceAggregator.ts`

Holds a list of registered `PlatformConnector` instances. Exposes:
- `fetchAll(since?: Date): Promise<MessageLog[]>` — runs all connectors in parallel via `Promise.allSettled`, merges and sorts by timestamp, filters out failed connectors
- `getConnectorSummaries(): ConnectorSummary[]` — returns status data for the Integrations Panel

`generateDashboardData()` in `analysisEngine.ts` calls `SourceAggregator.fetchAll()` and passes the result to `analyzeLogs()`.

---

## Dummy Data Distribution

Existing dummy data in `sensorDummyData.ts` is tagged and distributed across connectors. No new member data is created.

| Member | Assigned Platform |
|---|---|
| Jordan Reyes (Senior Designer) | Slack |
| Marcus Webb (Product Manager) | Slack |
| Priya Nair (Frontend Engineer) | Slack |
| Sam Kowalski (Engineering Lead) | Teams |
| Dani Ortega (UX Researcher) | Teams |
| Aisha Tremblay (Content Strategist) | Google |

Each connector's `fetchMessages()` returns only its assigned members' logs, with the appropriate `source` field set.

---

## New Files

```
services/
  connectors/
    types.ts
    SlackConnector.ts
    TeamsConnector.ts
    GoogleConnector.ts
    SourceAggregator.ts
components/
  IntegrationsPanel/
    index.tsx
    ConnectorCard.tsx
```

---

## Modified Files

| File | Change |
|---|---|
| `types.ts` | Add `source` and `channelName` to `MessageLog` |
| `services/analysisEngine.ts` | `generateDashboardData()` calls `SourceAggregator.fetchAll()` |
| `data/sensorDummyData.ts` | Tag all message logs with `source` and `channelName`; split by platform |
| `App.tsx` | Add "Connections" button to header; manage `isPanelOpen` state; render `IntegrationsPanel` |
| `components/TeamPulse.tsx` | Add platform source icon to each member row |
| `components/SentinelReportCard.tsx` | Add "Signal source" tag to alert cards |

---

## Integrations Panel UI

### Entry Point
A **"Connections" button** in the existing header, positioned next to the "Live Monitoring" status badge. Clicking opens a right-side drawer overlay.

### Drawer Contents
Three `ConnectorCard` components — one per platform — each showing:

| Element | Detail |
|---|---|
| Platform logo + name | Slack / Microsoft Teams / Google Workspace |
| Status badge | `Simulated` (amber) / `Connected` (green) / `Disconnected` (gray) |
| Last sync | Timestamp from connector summary |
| Messages processed | Count from this connector's data |
| Channels monitored | List of channel names |
| "How to connect" (collapsible) | Auth flow, required scopes/permissions, env var name, any IT steps |

No fake Connect/Disconnect buttons. Status is accurate ("Simulated") and the connection instructions are the actionable handoff to a developer.

### Source Attribution (Main Dashboard)
- **TeamPulse rows:** Small platform icon next to each member's name (Slack `#`, Teams grid icon, Google chat bubble)
- **Alert cards:** A "Signal source" line in the card footer listing contributing platforms

---

## Error Handling

- `SourceAggregator` uses `Promise.allSettled` — individual connector failure does not crash the pipeline
- Failed connectors log to console and contribute zero messages
- If all connectors fail, `generateDashboardData()` falls back to `adaptAlerts()` (existing fallback behavior)

---

## What a Client's Developer Needs to Go Live

For each platform, three things:
1. Create the OAuth app / Azure AD registration with the documented scopes
2. Add the credential to `.env.local` using the documented env var name
3. Change the connector's `status` to `'connected'` and uncomment the live API call

The connector files are the handoff document.
