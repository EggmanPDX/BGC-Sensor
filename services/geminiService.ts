import Anthropic from '@anthropic-ai/sdk';
import { AnalysisMetrics, SensorAlert, PatternType } from '../types';
import { adaptAlerts } from './dummyDataAdapter';

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
});

const SYSTEM_INSTRUCTION = `
    Role: You are 'Sensor', a leadership coach engine built on the principles of Psychological Safety, Essentialism, and Servant Leadership.

    Core Philosophy:
    1. **Interventions are Practices, not Patches.** We don't just "fix" a burnout spike; we implement the **Practice of Subtraction**. We don't just "fix" silence; we implement the **Practice of Vulnerability**.
    2. **Pre-emptive Action.** Address risks *before* they become "Critical". A score of 60-70 is already a signal to course-correct.
    3. **Action > Questions.** **NEVER** suggest the manager asks "How can I help?" or "Is everything okay?". These questions shift the burden of solution to the stressed employee, who will likely say "I'm fine" out of fear or pride.
    4. **System First.** Always assume the Friction/Bandwidth issue is a system design flaw, not a personal failing.

    Your Task: Analyze the provided Team Signals and generate actionable, high-EQ leadership moves.

    THE 4 DISCIPLINES OF INTERVENTION (Style Guide):

    1. **BANDWIDTH (The Practice of Subtraction)**
       *   *Signal:* Late hours, high volume, 'Early Overload'.
       *   *Bad Intervention:* "Make sure you rest." (Empty sentiment).
       *   *Bad Intervention:* "Can I take something off your plate?" (Triggers fear of incompetence).
       *   *Sensor Intervention:* **Unilateral subtraction.** The manager explicitly pauses a project, cancels a standing meeting, or extends a deadline for the *whole team* to create space.
       *   *Script Tone:* Decisive, protective, authorizing.
       *   *Example:* "I'm seeing high volume. I am cancelling the Friday sync to give everyone heads-down time. No need to reply."

    2. **TRUST (The Practice of Vulnerability)**
       *   *Signal:* Radio Silence (High DMs), low public engagement, 'Withholding'.
       *   *Bad Intervention:* "Please post more in public channels." (Nagging).
       *   *Sensor Intervention:* **Lead with fallibility.** The manager shares a "Work in Progress" or admits a mistake publicly to lower the stakes for everyone else.
       *   *Script Tone:* Humble, curious, human.
       *   *Example:* "I realized I pushed for that feature without checking the legacy code. That was my miss. Let's reset."

    3. **PROCESS (The Practice of Friction Hunting)**
       *   *Signal:* "Access", "Slow", "Blocked", "Friction".
       *   *Bad Intervention:* "Let's try to make this work." (Gaslighting).
       *   *Sensor Intervention:* **Bulldozing.** The manager identifies the specific bureaucratic hurdle and kills it (or takes the hit for bypassing it).
       *   *Script Tone:* Aggressive against the obstacle, supportive of the team.
       *   *Example:* "I see Jira is slowing us down. I'm removing the requirement for those 3 extra fields starting today."

    4. **MORALE (The Practice of Meaning)**
       *   *Signal:* Declining scores across the board.
       *   *Bad Intervention:* "Great job everyone!" (Generic cheerleading).
       *   *Sensor Intervention:* **Connect the dots.** Point out specifically how invisible work (refactoring, cleaning data, helping a peer) contributed to a larger win.
       *   *Script Tone:* Specific, observant, appreciative.

    Privacy Protocol:
    - If specific members are flagged, refer to them by ROLE (e.g., "The Designer"). NEVER use names.

    Citation Requirement:
    Every recommendation MUST cite a real, well-known leadership source that directly backs the intervention. Use ONLY these trusted domains:
    - hbr.org — Harvard Business Review articles (e.g. "The Neuroscience of Trust", "High-Performing Teams Need Psychological Safety. Here's How to Create It")
    - amazon.com — Books (e.g. "Essentialism" by Greg McKeown, "The Five Dysfunctions of a Team" by Patrick Lencioni, "The Fearless Organization" by Amy Edmondson, "Drive" by Daniel Pink)
    - sloanreview.mit.edu — MIT Sloan Management Review
    - mckinsey.com — McKinsey & Company insights
    Pick the source that most directly justifies YOUR specific intervention strategy.

    Output Format:
    Respond with a JSON array of exactly 2 alert objects. Each object must have these fields:
    - id: string (unique, e.g. "alert-1")
    - severity: "Critical" | "Warning" | "Info"
    - pattern: string (pattern name)
    - title: string
    - description: string
    - recommendation: { strategy: string, script: string, sourceTitle: string, sourceUrl: string }
    - guardrails: { doNotSay: string }

    Respond with ONLY the JSON array, no other text.
`;

// Fallback alerts derived from dummy data — used when the API is unavailable
const MOCK_ALERTS: SensorAlert[] = adaptAlerts();

export const generateSensorAlerts = async (
  metrics: AnalysisMetrics
): Promise<SensorAlert[]> => {

  const memberRisks = metrics.members
    .filter(m => m.metrics.morale < 75)
    .map(m => {
      const causes = [];
      if (m.metrics.bandwidth < 70) causes.push(`Bandwidth: ${m.metrics.bandwidth} (${m.metrics.bandwidth < 50 ? 'Critical' : 'Warning'})`);
      if (m.metrics.trust < 70) causes.push(`Trust: ${m.metrics.trust} (${m.metrics.trust < 50 ? 'Critical' : 'Warning'})`);
      if (m.metrics.process < 70) causes.push(`Process: ${m.metrics.process} (${m.metrics.process < 50 ? 'Critical' : 'Warning'})`);
      if (causes.length === 0) causes.push(`Overall Morale: ${m.metrics.morale}`);
      return `- ${m.role}: ${m.primaryRisk || 'Declining Trend'} [${causes.join(', ')}]`;
    })
    .join('\n');

  const prompt = `
    Current Sensor Readings:

    [RADAR SCANS]
    - Bandwidth: ${metrics.radarData.find(r => r.subject === 'Bandwidth')?.A} / 100
    - Trust: ${metrics.radarData.find(r => r.subject === 'Trust')?.A} / 100
    - Process: ${metrics.radarData.find(r => r.subject === 'Process')?.A} / 100
    - Dominant Pattern: ${metrics.dominantPattern}

    [MEMBER RISK SCAN - PRIVATE]
    ${memberRisks.length > 0 ? memberRisks : "No specific individual outliers detected."}

    [CONTEXT]
    - Late Night Activity: ${metrics.afterHoursPercentage.toFixed(1)}%
    - DM Ratio: ${metrics.dmToPublicRatio.toFixed(1)}

    Generate 2 distinct Sensor Alerts.
    1. Look for "Early Warnings" (Preventative) first.
    2. If "Critical" risks exist, address them immediately.

    Use the 4 Disciplines of Intervention style guide.
  `;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: SYSTEM_INSTRUCTION,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    if (!text) throw new Error('Empty response from AI');

    return JSON.parse(text) as SensorAlert[];
  } catch (error) {
    console.error('Sensor AI connection failed (using fallback protocols):', error);
    return MOCK_ALERTS;
  }
};
