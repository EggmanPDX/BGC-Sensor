import { MessageLog, AnalysisMetrics, PatternType, Theme, TrendData, TeamMember } from '../types';
import { buildAnalysisMetrics } from './dummyDataAdapter';
import { aggregator } from './connectors/SourceAggregator';

/**
 * Analysis Engine for Sensor
 * Processes raw logs locally to produce the Dashboard Signal.
 */

const FRICTION_KEYWORDS = ['permissions', 'access', 'login', 'slow', 'broken', 'error', 'jira', 'ticket', 'blocked', 'wait'];

// Mock Users with specific roles to simulate patterns
const MOCK_USERS = [
  { id: 'u1', name: 'Sarah Jenkins', role: 'Product Designer', initials: 'SJ' },
  { id: 'u2', name: 'Marcus Chen', role: 'Tech Lead', initials: 'MC' },
  { id: 'u3', name: 'Emily Ross', role: 'Frontend Dev', initials: 'ER' },
  { id: 'u4', name: 'David Kim', role: 'Backend Dev', initials: 'DK' },
  { id: 'u5', name: 'Jessica Alva', role: 'QA Engineer', initials: 'JA' },
  { id: 'u6', name: 'Tom Baker', role: 'DevOps', initials: 'TB' },
  { id: 'u7', name: 'Linda Wu', role: 'Product Manager', initials: 'LW' },
  { id: 'u8', name: 'James Smith', role: 'Junior Dev', initials: 'JS' },
];

// Simulated Theme Extraction
const MOCK_THEMES: Theme[] = [
  { id: '1', topic: 'Project Apollo Launch', volume: 'High', sentiment: 'Friction', keywords: ['deadline', 'scope', 'late'] },
  { id: '2', topic: 'Q3 Planning', volume: 'Medium', sentiment: 'Neutral', keywords: ['budget', 'headcount'] },
  { id: '3', topic: 'JIRA/Access Issues', volume: 'Medium', sentiment: 'Negative', keywords: ['permissions', 'login', 'error'] },
  { id: '4', topic: 'Team Offsite', volume: 'Low', sentiment: 'Positive', keywords: ['drinks', 'friday', 'fun'] },
];

// Helper to calculate scores for a specific set of logs
const calculateScores = (logs: MessageLog[]) => {
  if (logs.length === 0) return { bandwidth: 100, trust: 100, process: 100, morale: 100, afterHoursPercentage: 0, dmToPublicRatio: 0, frictionCounts: {} };

  let afterHoursCount = 0;
  let dmCount = 0;
  let publicCount = 0;
  const frictionCounts: Record<string, number> = {};

  logs.forEach(log => {
    const date = new Date(log.timestamp);
    const hour = date.getHours();

    // Midnight Oil Logic: Messages after 6 PM (18:00) or before 6 AM
    if (hour >= 18 || hour < 6) {
      afterHoursCount++;
    }

    // Channel Type
    if (log.channelType === 'dm') dmCount++;
    else publicCount++;

    // Keyword Search
    const words = log.content.toLowerCase().split(/\W+/);
    words.forEach(word => {
      if (FRICTION_KEYWORDS.includes(word)) {
        frictionCounts[word] = (frictionCounts[word] || 0) + 1;
      }
    });
  });

  const totalMessages = logs.length;
  const afterHoursPercentage = (afterHoursCount / totalMessages) * 100;
  const dmToPublicRatio = publicCount === 0 ? dmCount : dmCount / publicCount;

  // Radar Chart Calculations
  const bandwidthScore = Math.max(10, 100 - (afterHoursPercentage * 2.5));
  const trustScore = Math.max(10, 100 - (dmToPublicRatio * 10));
  
  const totalFrictionEvents = Object.values(frictionCounts).reduce((a, b) => a + b, 0);
  const frictionPenalty = (totalFrictionEvents / totalMessages) * 400; 
  const toolsScore = Math.max(10, 100 - frictionPenalty);

  let moraleScore = 85;
  if (bandwidthScore < 50) moraleScore -= 30;
  else if (bandwidthScore < 70) moraleScore -= 10;

  if (trustScore < 50) moraleScore -= 20;
  else if (trustScore < 70) moraleScore -= 5;

  if (toolsScore < 50) moraleScore -= 10;
  else if (toolsScore < 70) moraleScore -= 5;

  return {
    bandwidth: Math.round(bandwidthScore),
    trust: Math.round(trustScore),
    process: Math.round(toolsScore),
    morale: Math.max(10, Math.round(moraleScore)),
    afterHoursPercentage,
    dmToPublicRatio,
    frictionCounts
  };
};

export const analyzeLogs = (logs: MessageLog[]): AnalysisMetrics => {
  const currentScores = calculateScores(logs);
  
  // Calculate Trends (Last 7 days)
  const trends: TrendData[] = [];
  const now = new Date();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dayLabel = days[d.getDay()];
    
    const dayLogs = logs.filter(l => {
        const logDate = new Date(l.timestamp);
        return logDate.getDate() === d.getDate() && logDate.getMonth() === d.getMonth();
    });

    const dayScores = calculateScores(dayLogs);
    trends.push({
        day: dayLabel,
        Bandwidth: dayScores.bandwidth,
        Trust: dayScores.trust,
        Process: dayScores.process,
        Morale: dayScores.morale
    });
  }

  // Calculate 7-Day Averages
  const avgBandwidth = Math.round(trends.reduce((acc, curr) => acc + curr.Bandwidth, 0) / 7);
  const avgTrust = Math.round(trends.reduce((acc, curr) => acc + curr.Trust, 0) / 7);
  const avgProcess = Math.round(trends.reduce((acc, curr) => acc + curr.Process, 0) / 7);
  const avgMorale = Math.round(trends.reduce((acc, curr) => acc + curr.Morale, 0) / 7);

  const frictionKeywordsDetected = Object.entries(currentScores.frictionCounts || {})
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([word]) => word);

  // Determine Dominant Pattern
  let dominantPattern = PatternType.HEALTHY_FLOW;
  if ((currentScores.afterHoursPercentage || 0) > 25) {
    dominantPattern = PatternType.MIDNIGHT_OIL;
  } else if ((currentScores.dmToPublicRatio || 0) > 4) {
    dominantPattern = PatternType.RADIO_SILENCE;
  } else if (frictionKeywordsDetected.length > 0 && Object.values(currentScores.frictionCounts || {}).reduce((a, b) => a + b, 0) > logs.length * 0.05) {
    dominantPattern = PatternType.HELP_DESK;
  }

  const radarData = [
    { subject: 'Bandwidth', A: currentScores.bandwidth, B: avgBandwidth, fullMark: 100 },
    { subject: 'Trust', A: currentScores.trust, B: avgTrust, fullMark: 100 },
    { subject: 'Process', A: currentScores.process, B: avgProcess, fullMark: 100 },
    { subject: 'Morale', A: currentScores.morale, B: avgMorale, fullMark: 100 },
  ];

  // --- INDIVIDUAL MEMBER ANALYSIS ---
  const members: TeamMember[] = MOCK_USERS.map(user => {
    const userLogs = logs.filter(l => l.senderId === user.id);
    const scores = calculateScores(userLogs);
    
    let primaryRisk: string | null = null;
    
    // Expanded Logic for Early Detection (Prevention > Cure)
    if (scores.bandwidth < 50) primaryRisk = 'High Burnout Risk';
    else if (scores.bandwidth < 70) primaryRisk = 'Early Overload';
    
    else if (scores.trust < 50) primaryRisk = 'Siloed';
    else if (scores.trust < 70) primaryRisk = 'Withholding';
    
    else if (scores.process < 50) primaryRisk = 'Blocked';
    else if (scores.process < 70) primaryRisk = 'Friction';

    // Determine trend based on morale score for this prototype
    let trend: 'stable' | 'declining' | 'improving' = 'stable';
    if (scores.morale < 65) trend = 'declining';
    else if (scores.morale > 88) trend = 'improving';

    return {
        id: user.id,
        name: user.name,
        role: user.role,
        initials: user.initials,
        metrics: {
            bandwidth: scores.bandwidth,
            trust: scores.trust,
            process: scores.process,
            morale: scores.morale
        },
        primaryRisk,
        trend,
        source: 'simulated' as const,
    };
  });

  return {
    totalMessages: logs.length,
    afterHoursPercentage: currentScores.afterHoursPercentage || 0,
    dmToPublicRatio: currentScores.dmToPublicRatio || 0,
    avgReplyTimeMinutes: 45,
    frictionKeywordsDetected,
    dominantPattern,
    radarData,
    trends,
    members
  };
};

// Generates dashboard data from the dummy data layer
export async function generateDashboardData(): Promise<{ metrics: AnalysisMetrics }> {
  const [messages, base] = await Promise.all([
    aggregator.fetchAll(),
    Promise.resolve(buildAnalysisMetrics()),
  ]);

  const memberSources = messages.reduce<Record<string, MessageLog['source']>>(
    (acc, msg) => { acc[msg.senderId] = msg.source; return acc; },
    {}
  );

  return {
    metrics: {
      ...base.metrics,
      members: base.metrics.members.map(member => ({
        ...member,
        source: memberSources[member.id] ?? 'simulated',
      })),
    },
  };
}