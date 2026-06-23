// sensor-dummy-data.ts
// Drop this file into src/data/ or src/lib/
// Import wherever your data layer lives and swap out the simulated stream

// ─── TYPES ──────────────────────────────────────────────────────────────────

export type RiskLevel = 'low' | 'moderate' | 'high' | 'critical';

export type SignalCategory =
  | 'stress'
  | 'disengagement'
  | 'collaboration'
  | 'communication';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar: string; // initials fallback
  riskLevel: RiskLevel;
  riskScore: number; // 0–100
  lastActive: string; // ISO date string
  signals: Signal[];
}

export interface Signal {
  category: SignalCategory;
  severity: number; // 0–100
  label: string;
  detail: string;
  detectedAt: string; // ISO date string
}

export interface SensorAlert {
  id: string;
  memberId: string;
  memberName: string;
  triggeredBy: string; // which signal
  summary: string;
  intervention: string;
  source: string; // research citation flavor text
  timestamp: string;
  read: boolean;
}

export interface TeamMetric {
  week: string;
  stressIndex: number;
  engagementScore: number;
  collaborationRate: number;
  communicationHealth: number;
}

export interface SentimentTheme {
  theme: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  frequency: number; // how many times this week
  trend: 'up' | 'down' | 'flat';
}

// ─── TEAM MEMBERS ───────────────────────────────────────────────────────────

export const teamMembers: TeamMember[] = [
  {
    id: 'tm-001',
    name: 'Jordan Reyes',
    role: 'Senior Designer',
    avatar: 'JR',
    riskLevel: 'critical',
    riskScore: 87,
    lastActive: '2026-05-18T08:12:00Z',
    signals: [
      {
        category: 'stress',
        severity: 91,
        label: 'Overwork pattern detected',
        detail: 'Messages sent between 10pm–1am on 4 of the last 7 days.',
        detectedAt: '2026-05-17T22:34:00Z',
      },
      {
        category: 'communication',
        severity: 72,
        label: 'Response latency increasing',
        detail:
          'Average reply time has increased from 18 min to 4.2 hrs over the past 10 days.',
        detectedAt: '2026-05-16T14:00:00Z',
      },
    ],
  },
  {
    id: 'tm-002',
    name: 'Marcus Webb',
    role: 'Product Manager',
    avatar: 'MW',
    riskLevel: 'high',
    riskScore: 71,
    lastActive: '2026-05-17T15:45:00Z',
    signals: [
      {
        category: 'disengagement',
        severity: 78,
        label: 'Reduced team participation',
        detail:
          'Zero contributions to #design-review and #sprint-planning channels for 8 days.',
        detectedAt: '2026-05-15T09:00:00Z',
      },
      {
        category: 'collaboration',
        severity: 65,
        label: 'Idea-sharing decline',
        detail: 'Message volume in collaborative threads down 60% vs. 30-day baseline.',
        detectedAt: '2026-05-14T11:22:00Z',
      },
    ],
  },
  {
    id: 'tm-003',
    name: 'Priya Nair',
    role: 'Frontend Engineer',
    avatar: 'PN',
    riskLevel: 'moderate',
    riskScore: 44,
    lastActive: '2026-05-18T10:30:00Z',
    signals: [
      {
        category: 'stress',
        severity: 48,
        label: 'Elevated urgency language',
        detail:
          'Use of urgency markers ("ASAP", "blocking", "need this now") up 3x this week.',
        detectedAt: '2026-05-17T16:10:00Z',
      },
    ],
  },
  {
    id: 'tm-004',
    name: 'Dani Ortega',
    role: 'UX Researcher',
    avatar: 'DO',
    riskLevel: 'low',
    riskScore: 18,
    lastActive: '2026-05-18T09:55:00Z',
    signals: [],
  },
  {
    id: 'tm-005',
    name: 'Sam Kowalski',
    role: 'Engineering Lead',
    avatar: 'SK',
    riskLevel: 'moderate',
    riskScore: 52,
    lastActive: '2026-05-17T18:20:00Z',
    signals: [
      {
        category: 'disengagement',
        severity: 55,
        label: 'Reduced async communication',
        detail:
          'Daily message count dropped from avg 34 to 11 over the past 5 days.',
        detectedAt: '2026-05-16T08:45:00Z',
      },
    ],
  },
  {
    id: 'tm-006',
    name: 'Aisha Tremblay',
    role: 'Content Strategist',
    avatar: 'AT',
    riskLevel: 'low',
    riskScore: 22,
    lastActive: '2026-05-18T11:00:00Z',
    signals: [],
  },
];

// ─── SENSOR FEED (pre-generated alerts) ──────────────────────────────────────
// Use these as static fallback or as the initial feed state.
// Replace with Claude API output once the API is wired.

export const sensorAlerts: SensorAlert[] = [
  {
    id: 'alert-001',
    memberId: 'tm-001',
    memberName: 'Jordan Reyes',
    triggeredBy: 'Overwork pattern detected',
    summary:
      'Jordan is working past 10pm four nights a week. That\'s not a personal habit — it\'s a workload problem that landed on this person. If the team\'s priorities weren\'t scoped right, or deadlines were set without capacity checks, this is the result. The signal is in the data; the cause is likely in how work got assigned.',
    intervention:
      'Block 30 minutes this week for a 1:1. Don\'t open with "are you okay" — that makes it their problem to manage. Ask what\'s on their plate and what you can remove. Then actually remove something. Protect them from new asks until the pattern breaks.',
    source: 'Sonnentag & Fritz (2015) — Recovery from work stress: A meta-analysis',
    timestamp: '2026-05-18T08:30:00Z',
    read: false,
  },
  {
    id: 'alert-002',
    memberId: 'tm-002',
    memberName: 'Marcus Webb',
    triggeredBy: 'Reduced team participation',
    summary:
      'Marcus has gone 8 days without contributing to collaborative channels. People don\'t go quiet for no reason. Withdrawal usually means one of three things: they feel unheard, their ideas have been dismissed before, or something about the environment feels unsafe to speak into. Before assuming this is a Marcus problem, ask what the team dynamic has been like.',
    intervention:
      'Give Marcus a visible, low-pressure role — lead the next retro, own one agenda item in the all-hands. Don\'t reference the silence. Create a reason to re-engage, not a spotlight on the disengagement.',
    source: 'Kahn (1990) — Psychological conditions of personal engagement and disengagement at work',
    timestamp: '2026-05-17T14:00:00Z',
    read: false,
  },
  {
    id: 'alert-003',
    memberId: 'tm-003',
    memberName: 'Priya Nair',
    triggeredBy: 'Elevated urgency language',
    summary:
      'Urgency language in Priya\'s messages is up 3x this week. "ASAP", "blocking", "need this now." This is rarely about the person — it\'s about a system that\'s putting pressure on them with no relief valve. Scope creep, unclear ownership, or a manager not removing blockers fast enough all show up here first.',
    intervention:
      'DM her this week: "Anything blocking you that I should be clearing?" If she names something, fix it before the next standup — publicly if possible. Visible advocacy changes what people feel safe saying.',
    source: 'Edmondson (1999) — Psychological safety and learning behavior in work teams',
    timestamp: '2026-05-17T16:45:00Z',
    read: true,
  },
  {
    id: 'alert-004',
    memberId: 'tm-005',
    memberName: 'Sam Kowalski',
    triggeredBy: 'Reduced async communication',
    summary:
      'Sam\'s message volume dropped 68% in 5 days. Two possibilities: he\'s finally getting deep work time (good), or he\'s pulling back because something in the environment isn\'t working (worth knowing). As Engineering Lead, his silence also creates a vacuum — the team may be stuck waiting on decisions he doesn\'t know they\'re waiting on.',
    intervention:
      'In your next 1:1, ask whether he\'s been getting enough uninterrupted time. If the answer is yes — great, protect it. If the answer is no, check his calendar. Leads are usually the most over-meeting people on the team, and nobody is going to fix that except you.',
    source: 'Newport (2016) — Deep Work; McKinsey Global Institute (2012) — meetings and productivity',
    timestamp: '2026-05-16T09:00:00Z',
    read: true,
  },
];

// ─── TEAM METRICS (8-week trend for DataVisualizer) ──────────────────────────

export const teamMetrics: TeamMetric[] = [
  {
    week: 'Mar 24',
    stressIndex: 32,
    engagementScore: 78,
    collaborationRate: 81,
    communicationHealth: 85,
  },
  {
    week: 'Mar 31',
    stressIndex: 29,
    engagementScore: 82,
    collaborationRate: 79,
    communicationHealth: 88,
  },
  {
    week: 'Apr 7',
    stressIndex: 35,
    engagementScore: 80,
    collaborationRate: 76,
    communicationHealth: 84,
  },
  {
    week: 'Apr 14',
    stressIndex: 41,
    engagementScore: 74,
    collaborationRate: 72,
    communicationHealth: 80,
  },
  {
    week: 'Apr 21',
    stressIndex: 48,
    engagementScore: 70,
    collaborationRate: 68,
    communicationHealth: 75,
  },
  {
    week: 'Apr 28',
    stressIndex: 55,
    engagementScore: 65,
    collaborationRate: 64,
    communicationHealth: 71,
  },
  {
    week: 'May 5',
    stressIndex: 62,
    engagementScore: 59,
    collaborationRate: 61,
    communicationHealth: 66,
  },
  {
    week: 'May 12',
    stressIndex: 71,
    engagementScore: 54,
    collaborationRate: 57,
    communicationHealth: 60,
  },
];

// ─── SENTIMENT THEMES (for DataVisualizer tags) ───────────────────────────────

export const sentimentThemes: SentimentTheme[] = [
  {
    theme: 'deadline pressure',
    sentiment: 'negative',
    frequency: 34,
    trend: 'up',
  },
  {
    theme: 'launch excitement',
    sentiment: 'positive',
    frequency: 18,
    trend: 'flat',
  },
  {
    theme: 'unclear requirements',
    sentiment: 'negative',
    frequency: 27,
    trend: 'up',
  },
  {
    theme: 'team wins',
    sentiment: 'positive',
    frequency: 12,
    trend: 'down',
  },
  {
    theme: 'blocked / waiting',
    sentiment: 'negative',
    frequency: 41,
    trend: 'up',
  },
  {
    theme: 'good collaboration',
    sentiment: 'positive',
    frequency: 9,
    trend: 'down',
  },
  {
    theme: 'scope creep',
    sentiment: 'neutral',
    frequency: 22,
    trend: 'up',
  },
  {
    theme: 'appreciation / thanks',
    sentiment: 'positive',
    frequency: 15,
    trend: 'flat',
  },
];

// ─── DASHBOARD SUMMARY (top-line stats) ───────────────────────────────────────

export const dashboardSummary = {
  teamSize: 6,
  activeAlerts: 2,
  watchList: 2,
  healthy: 2,
  avgRiskScore: 49,
  weekOverWeekRiskChange: +14, // positive = risk increased
  lastUpdated: '2026-05-18T11:00:00Z',
};
