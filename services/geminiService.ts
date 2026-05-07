import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisMetrics, SensorAlert, Theme, PatternType } from '../types';

// Fallback alerts to ensure the prototype works even if API Quota is exceeded
const MOCK_ALERTS: SensorAlert[] = [
  {
    id: 'mock-1',
    severity: 'Warning',
    pattern: PatternType.MIDNIGHT_OIL,
    title: 'Early Overload Detected',
    description: 'The team is exhibiting "Midnight Oil" signals with 30% of activity occurring after 6 PM. This indicates a Bandwidth deficit where personal time is being borrowed to meet deadlines.',
    recommendation: {
      strategy: 'The Practice of Subtraction',
      script: 'I noticed timestamps running late this week. To create space, I am unilaterally cancelling the Friday afternoon sync and extending the deadline for [Project X] until Tuesday. Use the recovered time to disconnect, not to do more work.'
    },
    guardrails: {
      doNotSay: 'Make sure you get some rest (shifts burden to them).'
    }
  },
  {
    id: 'mock-2',
    severity: 'Critical',
    pattern: PatternType.HELP_DESK,
    title: 'Process Friction Spike',
    description: 'Keywords "Access", "Permissions", and "Blocked" have appeared 14 times in the last 24 hours. The team is fighting the tools, not the problem.',
    recommendation: {
      strategy: 'The Practice of Friction Hunting',
      script: 'I see that the new security permissions are slowing us down. I am taking the hit to bypass the standard approval process for this sprint so you can unblock. I will handle the paperwork later.'
    },
    guardrails: {
      doNotSay: 'Let\'s just try to make it work for now.'
    }
  },
  {
    id: 'mock-3',
    severity: 'Info',
    pattern: PatternType.RADIO_SILENCE,
    title: 'Signal Check: Public Silence',
    description: 'Public channel volume has dropped while DM volume increased. This "Radio Silence" often happens when the team feels unsafe asking questions publicly.',
    recommendation: {
      strategy: 'The Practice of Vulnerability',
      script: 'I realized looking at the logs that I gave unclear direction on the launch criteria yesterday. That was my miss, and I apologize for the confusion. Let me clarify...'
    },
    guardrails: {
      doNotSay: 'Please post more updates in the public channel.'
    }
  }
];

export const generateSensorAlerts = async (
  metrics: AnalysisMetrics,
  themes: Theme[]
): Promise<SensorAlert[]> => {
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const systemInstruction = `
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
  `;

  // Format member risks for the prompt with detailed metric breakdown
  const memberRisks = metrics.members
    .filter(m => m.metrics.morale < 75) // Filter for actual risks and early warnings
    .map(m => {
        const causes = [];
        if (m.metrics.bandwidth < 70) causes.push(`Bandwidth: ${m.metrics.bandwidth} (${m.metrics.bandwidth < 50 ? 'Critical' : 'Warning'})`);
        if (m.metrics.trust < 70) causes.push(`Trust: ${m.metrics.trust} (${m.metrics.trust < 50 ? 'Critical' : 'Warning'})`);
        if (m.metrics.process < 70) causes.push(`Process: ${m.metrics.process} (${m.metrics.process < 50 ? 'Critical' : 'Warning'})`);
        // Default cause if morale is low but no single metric is critical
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

    [ACTIVE THEMES]
    ${themes.map(t => `- ${t.topic} (Sentiment: ${t.sentiment})`).join('\n')}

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
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
              type: Type.OBJECT,
              properties: {
                  id: { type: Type.STRING },
                  severity: { type: Type.STRING, enum: ["Critical", "Warning", "Info"] },
                  pattern: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  recommendation: {
                      type: Type.OBJECT,
                      properties: {
                          strategy: { type: Type.STRING },
                          script: { type: Type.STRING }
                      },
                      required: ["strategy", "script"]
                  },
                  guardrails: {
                      type: Type.OBJECT,
                      properties: {
                          doNotSay: { type: Type.STRING }
                      },
                      required: ["doNotSay"]
                  }
              },
              required: ["id", "severity", "pattern", "title", "description", "recommendation", "guardrails"]
          }
        }
      }
    });

    if (!response.text) {
      throw new Error("Empty response from AI");
    }

    return JSON.parse(response.text) as SensorAlert[];
  } catch (error) {
    console.error("Sensor AI connection failed (using fallback protocols):", error);
    // Return mock alerts so the UI remains functional during API outages/quota limits
    return MOCK_ALERTS;
  }
};