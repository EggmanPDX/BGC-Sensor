
export interface MessageLog {
  id?: string;
  timestamp: string; // ISO string
  channelType: 'public' | 'dm';
  content: string;
  senderId: string;
  source: 'slack' | 'teams' | 'google' | 'simulated';
  channelName?: string;
}

export enum PatternType {
  MIDNIGHT_OIL = 'After-Hours Overwork',
  RADIO_SILENCE = 'Radio Silence',
  HELP_DESK = 'Help Desk',
  HEALTHY_FLOW = 'Healthy Flow',
  UNKNOWN = 'Unknown'
}

export interface RadarMetric {
  subject: string;
  A: number; // Current Team Score
  B: number; // 7-Day Average Score
  fullMark: number;
}

export interface Theme {
  id: string;
  topic: string;
  volume: 'High' | 'Medium' | 'Low';
  sentiment: 'Positive' | 'Neutral' | 'Negative' | 'Friction';
  keywords: string[];
}

export interface TrendData {
  day: string;
  Bandwidth: number;
  Trust: number;
  Process: number;
  Morale: number;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  initials: string;
  metrics: {
    bandwidth: number;
    trust: number;
    process: number;
    morale: number;
  };
  primaryRisk: string | null; // e.g. "Burnout Risk", "Siloed", "Blocked"
  trend: 'stable' | 'declining' | 'improving';
  source: 'slack' | 'teams' | 'google' | 'simulated';
}

export interface AnalysisMetrics {
  totalMessages: number;
  afterHoursPercentage: number; 
  dmToPublicRatio: number;
  avgReplyTimeMinutes: number;
  frictionKeywordsDetected: string[];
  dominantPattern: PatternType;
  radarData: RadarMetric[];
  trends: TrendData[];
  members: TeamMember[];
}

export interface SensorAlert {
  id: string;
  memberId: string;       // links alert to specific team member
  severity: 'Critical' | 'Warning' | 'Info';
  pattern: PatternType;
  title: string;
  description: string; // The Diagnostic
  recommendation: { // The Intervention
    strategy: string;
    script: string;
    sourceTitle: string;
    sourceUrl: string;
  };
  guardrails: {
    doNotSay: string;
  }
}

export interface DashboardData {
  metrics: AnalysisMetrics;
  themes: Theme[];
  alerts: SensorAlert[];
}
