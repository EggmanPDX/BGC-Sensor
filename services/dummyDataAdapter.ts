import {
  teamMembers as dummyMembers,
  sensorAlerts as dummyAlerts,
  teamMetrics,
} from '../data/sensorDummyData';
import { AnalysisMetrics, PatternType, SensorAlert, TeamMember, TrendData } from '../types';

const adaptMember = (m: typeof dummyMembers[number]): TeamMember => {
  const signalMap = new Map<string, number>();
  m.signals.forEach(s => {
    signalMap.set(s.category, Math.max(signalMap.get(s.category) || 0, s.severity));
  });

  const stressSev = signalMap.get('stress') || 0;
  const disSev = signalMap.get('disengagement') || 0;
  const collabSev = signalMap.get('collaboration') || 0;
  const commSev = signalMap.get('communication') || 0;

  const bandwidth = stressSev > 0 ? Math.max(10, Math.round(100 - stressSev * 0.7)) : 88;
  const trust = (disSev + collabSev) > 0
    ? Math.max(10, Math.round(100 - disSev * 0.5 - collabSev * 0.3))
    : 88;
  const process = commSev > 0 ? Math.max(10, Math.round(100 - commSev * 0.5)) : 88;
  const morale = Math.max(10, Math.round(100 - m.riskScore * 0.7));

  let primaryRisk: string | null = null;
  if (bandwidth < 50) primaryRisk = 'High Burnout Risk';
  else if (bandwidth < 70) primaryRisk = 'Early Overload';
  else if (trust < 50) primaryRisk = 'Siloed';
  else if (trust < 70) primaryRisk = 'Withholding';
  else if (process < 50) primaryRisk = 'Blocked';
  else if (process < 70) primaryRisk = 'Friction';

  const trend: TeamMember['trend'] =
    m.riskLevel === 'critical' || m.riskLevel === 'high' ? 'declining'
    : m.riskLevel === 'low' ? 'improving'
    : 'stable';

  return {
    id: m.id,
    name: m.name,
    role: m.role,
    initials: m.avatar,
    metrics: { bandwidth, trust, process, morale },
    primaryRisk,
    trend,
    source: 'simulated' as const,
  };
};


const alertMeta: Array<{
  severity: SensorAlert['severity'];
  pattern: PatternType;
  title: string;
  strategy: string;
  doNotSay: string;
  sourceTitle: string;
  sourceUrl: string;
}> = [
  {
    severity: 'Critical',
    pattern: PatternType.MIDNIGHT_OIL,
    title: 'Burnout Risk: After-Hours Overwork',
    strategy: 'The Practice of Subtraction',
    doNotSay: '"Are you okay?" shifts the burden of solution to the stressed employee.',
    sourceTitle: 'Essentialism: The Disciplined Pursuit of Less — Greg McKeown',
    sourceUrl: 'https://www.amazon.com/Essentialism-Disciplined-Pursuit-Greg-McKeown/dp/0804137382',
  },
  {
    severity: 'Warning',
    pattern: PatternType.RADIO_SILENCE,
    title: 'Disengagement Detected: Public Channel Withdrawal',
    strategy: 'The Practice of Vulnerability',
    doNotSay: '"Please post more in public channels." is nagging — it signals surveillance.',
    sourceTitle: 'The Five Dysfunctions of a Team — Patrick Lencioni',
    sourceUrl: 'https://www.amazon.com/Five-Dysfunctions-Team-Leadership-Fable/dp/0787960756',
  },
  {
    severity: 'Info',
    pattern: PatternType.HELP_DESK,
    title: 'Early Signal: Urgency Language Spike',
    strategy: 'The Practice of Friction Hunting',
    doNotSay: '"Are you stressed?" assumes emotion before confirming whether the issue is systemic.',
    sourceTitle: 'High-Performing Teams Need Psychological Safety — Harvard Business Review',
    sourceUrl: 'https://hbr.org/2017/08/high-performing-teams-need-psychological-safety-heres-how-to-create-it',
  },
  {
    severity: 'Info',
    pattern: PatternType.RADIO_SILENCE,
    title: 'Watch: Reduced Async Communication',
    strategy: 'The Practice of Vulnerability',
    doNotSay: '"You need to communicate more." is nagging and ignores legitimate deep-work patterns.',
    sourceTitle: 'The Neuroscience of Trust — Harvard Business Review',
    sourceUrl: 'https://hbr.org/2017/01/the-neuroscience-of-trust',
  },
];

export const adaptAlerts = (): SensorAlert[] =>
  dummyAlerts.map((a, i) => {
    const meta = alertMeta[i] ?? alertMeta[alertMeta.length - 1];
    return {
      id: a.id,
      memberId: a.memberId,
      severity: meta.severity,
      pattern: meta.pattern,
      title: meta.title,
      description: a.summary,
      recommendation: {
        strategy: meta.strategy,
        script: a.intervention,
        sourceTitle: meta.sourceTitle,
        sourceUrl: meta.sourceUrl,
      },
      guardrails: {
        doNotSay: meta.doNotSay,
      },
    };
  });

export const buildAnalysisMetrics = (): { metrics: AnalysisMetrics } => {
  const members = dummyMembers.map(adaptMember);

  const trends: TrendData[] = teamMetrics.map(tm => ({
    day: tm.week,
    Bandwidth: 100 - tm.stressIndex,
    Trust: tm.engagementScore,
    Process: tm.collaborationRate,
    Morale: tm.communicationHealth,
  }));

  // Current scores = average of member metrics
  const avg = (fn: (m: TeamMember) => number) =>
    Math.round(members.reduce((sum, m) => sum + fn(m), 0) / members.length);

  const currentBandwidth = avg(m => m.metrics.bandwidth);
  const currentTrust = avg(m => m.metrics.trust);
  const currentProcess = avg(m => m.metrics.process);
  const currentMorale = avg(m => m.metrics.morale);

  // Historical averages from last 7 trend entries
  const histSlice = trends.slice(-7);
  const histAvg = (key: keyof TrendData) =>
    Math.round(histSlice.reduce((sum, t) => sum + (t[key] as number), 0) / histSlice.length);

  const radarData = [
    { subject: 'Bandwidth', A: currentBandwidth, B: histAvg('Bandwidth'), fullMark: 100 },
    { subject: 'Trust', A: currentTrust, B: histAvg('Trust'), fullMark: 100 },
    { subject: 'Process', A: currentProcess, B: histAvg('Process'), fullMark: 100 },
    { subject: 'Morale', A: currentMorale, B: histAvg('Morale'), fullMark: 100 },
  ];

  const afterHoursPercentage = 29.5;
  const dmToPublicRatio = 3.8;
  const frictionKeywordsDetected = ['blocked', 'deadline', 'requirements', 'scope', 'waiting'];

  const dominantPattern =
    afterHoursPercentage > 25 ? PatternType.MIDNIGHT_OIL
    : dmToPublicRatio > 4 ? PatternType.RADIO_SILENCE
    : PatternType.HEALTHY_FLOW;

  const totalMessages = teamMetrics.reduce((sum, t) => sum + t.engagementScore, 0);

  const metrics: AnalysisMetrics = {
    totalMessages,
    afterHoursPercentage,
    dmToPublicRatio,
    avgReplyTimeMinutes: 67,
    frictionKeywordsDetected,
    dominantPattern,
    radarData,
    trends,
    members,
  };

  return { metrics };
};
