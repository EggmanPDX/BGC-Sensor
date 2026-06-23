import React, { useState, useRef, useEffect } from 'react';
import { TeamMember, SensorAlert } from '../types';
import { AlertCard } from './SentinelReportCard';

interface TeamPulseProps {
  members: TeamMember[];
  alerts?: SensorAlert[];
  search?: string;
  onAddMember?: (member: TeamMember) => void;
  onRemoveMember?: (id: string) => void;
}

// ── Add Employee Modal ────────────────────────────────────────────────────────

interface AddEmployeeModalProps {
  onClose: () => void;
  onAdd: (member: TeamMember) => void;
}

const OPT_IN_MESSAGE = (name: string) =>
  `Hey${name ? ` ${name.split(' ')[0]}` : ''} 👋 — quick note from your manager.\n\nWe're using a tool called Sensor.OS to help the team stay healthy. It watches for patterns in Slack activity — things like response times or after-hours messaging — that might signal someone is overloaded or needs support. It looks at patterns, not message content.\n\nParticipating is completely optional. If you'd rather not be included, just let me know and I'll remove you — no questions asked.\n\nIf you're open to it, just reply "yes" or give me a thumbs up here. Happy to answer any questions.`;

const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({ onClose, onAdd }) => {
  const [name, setName]   = useState('');
  const [role, setRole]   = useState('');
  const [sent, setSent]   = useState(false);
  const nameRef           = useRef<HTMLInputElement>(null);

  useEffect(() => { nameRef.current?.focus(); }, []);

  const initials = name.trim()
    .split(' ')
    .filter(Boolean)
    .map(p => p[0].toUpperCase())
    .slice(0, 2)
    .join('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim()) return;
    setSent(true);
    setTimeout(() => {
      const newMember: TeamMember = {
        id: `custom-${Date.now()}`,
        name: name.trim(),
        role: role.trim(),
        initials: initials || '?',
        metrics: { bandwidth: 85, trust: 85, process: 85, morale: 85 },
        primaryRisk: null,
        trend: 'stable',
        source: 'simulated',
      };
      onAdd(newMember);
      onClose();
    }, 1400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-lg py-md border-b border-outline-variant">
          <div>
            <p className="text-label-caps text-on-surface-variant uppercase tracking-widest">Team Roster</p>
            <h3 className="text-headline-sm font-bold">Add Team Member</h3>
          </div>
          <button onClick={onClose} className="p-1 text-on-surface-variant hover:text-on-surface rounded transition-colors">
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {sent ? (
          <div className="px-lg py-xl flex flex-col items-center gap-md text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500 flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-[24px]">check</span>
            </div>
            <p className="text-body-md font-bold text-on-surface">Opt-in message sent</p>
            <p className="text-body-sm text-on-surface-variant">
              {name.split(' ')[0]} will be added to the roster once they confirm.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-lg space-y-lg">

            {/* Form fields */}
            <div className="space-y-md">
              <div>
                <label className="text-label-caps text-on-surface-variant uppercase block mb-xs">Full Name</label>
                <input
                  ref={nameRef}
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Jordan Reyes"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm text-body-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
              <div>
                <label className="text-label-caps text-on-surface-variant uppercase block mb-xs">Role</label>
                <input
                  value={role}
                  onChange={e => setRole(e.target.value)}
                  placeholder="e.g. Senior Designer"
                  className="w-full bg-surface-container-low border border-outline-variant rounded-lg px-md py-sm text-body-sm focus:outline-none focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
            </div>

            {/* Opt-in preview */}
            <div>
              <div className="flex items-center gap-xs mb-sm">
                <span className="material-symbols-outlined text-[14px] text-on-surface-variant">send</span>
                <p className="text-label-caps text-on-surface-variant uppercase">Opt-in message preview</p>
              </div>
              <div className="bg-surface-container-low border border-outline-variant rounded-xl p-md space-y-sm">
                {/* Slack-style sender */}
                <div className="flex items-center gap-sm">
                  <div className="w-6 h-6 rounded bg-primary-container text-white flex items-center justify-center text-[10px] font-bold shrink-0">TM</div>
                  <span className="text-label-caps font-bold text-on-surface">Team Manager</span>
                  <span className="text-label-caps text-on-surface-variant">via Sensor.OS</span>
                </div>
                <p className="text-body-sm text-on-surface whitespace-pre-line leading-relaxed">
                  {OPT_IN_MESSAGE(name)}
                </p>
              </div>
              <p className="text-label-caps text-on-surface-variant mt-xs">
                This message will be sent in Slack when you click Send.
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-sm pt-xs border-t border-outline-variant">
              <button
                type="button"
                onClick={onClose}
                className="px-md py-sm text-label-caps text-on-surface-variant hover:text-on-surface rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!name.trim() || !role.trim()}
                className="flex items-center gap-xs px-md py-sm bg-primary text-on-primary text-label-caps font-bold rounded-lg transition-opacity disabled:opacity-40 hover:opacity-90"
              >
                <span className="material-symbols-outlined text-[16px]">send</span>
                Send Opt-In &amp; Add
              </button>
            </div>

          </form>
        )}
      </div>
    </div>
  );
};

// ── Delete confirmation popover ───────────────────────────────────────────────

interface DeleteConfirmProps {
  name: string;
  onConfirm: () => void;
  onCancel: () => void;
}

const DeleteConfirm: React.FC<DeleteConfirmProps> = ({ name, onConfirm, onCancel }) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
    onClick={e => { if (e.target === e.currentTarget) onCancel(); }}
  >
    <div className="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl p-lg max-w-sm mx-4 space-y-md">
      <div className="flex items-start gap-md">
        <div className="w-9 h-9 rounded-full bg-error-container flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-on-error-container text-[18px]">person_remove</span>
        </div>
        <div>
          <p className="text-body-sm font-bold text-on-surface">Remove {name}?</p>
          <p className="text-label-caps text-on-surface-variant mt-xs">
            This removes them from your monitoring roster. Their data won't be deleted.
          </p>
        </div>
      </div>
      <div className="flex justify-end gap-sm">
        <button
          onClick={onCancel}
          className="px-md py-sm text-label-caps text-on-surface-variant hover:text-on-surface rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="px-md py-sm bg-error text-on-error text-label-caps font-bold rounded-lg hover:opacity-90 transition-opacity"
        >
          Remove
        </button>
      </div>
    </div>
  </div>
);

function matchAlerts(member: TeamMember, alerts: SensorAlert[]): SensorAlert[] {
  return alerts.filter(a => a.memberId === member.id);
}


interface Intervention {
  type: 'reinforcement' | 'correction';
  method: string;
  script: string;
  sourceTitle: string;
  sourceUrl: string;
}

// Positive reinforcement — for members with no primary risk
// Vary by strongest metric so it feels tailored, not generic
function getPositiveIntervention(m: TeamMember): Intervention {
  const top = Object.entries(m.metrics).sort((a, b) => b[1] - a[1])[0][0];
  if (top === 'trust') return {
    type: 'reinforcement',
    method: 'Radical Candor — Praise Specifically',
    script: `The trust signals from your team are genuinely strong right now. I want to name that publicly — the way you've been showing up is making everyone around you better.`,
    sourceTitle: 'Radical Candor — Kim Scott (Chapter 3: Praise)',
    sourceUrl: 'https://www.amazon.com/Radical-Candor-Revised-Kick-Ass-Humanity/dp/1250235375',
  };
  if (top === 'bandwidth') return {
    type: 'reinforcement',
    method: 'Progress Principle — Acknowledge Meaningful Work',
    script: `Your output has been strong and your bandwidth signals are healthy. That doesn't happen by accident — I want to make sure you know I see it and I don't take it for granted.`,
    sourceTitle: 'The Progress Principle — Amabile & Kramer (HBR)',
    sourceUrl: 'https://hbr.org/2011/05/the-power-of-small-wins',
  };
  if (top === 'process') return {
    type: 'reinforcement',
    method: 'Multipliers — Invest in Genius Makers',
    script: `The way you navigate process right now is exactly what makes work easier for everyone else. I'd like to put that skill to work — would you be open to running point on our next team process review?`,
    sourceTitle: 'Multipliers — Liz Wiseman (Chapter 4)',
    sourceUrl: 'https://www.amazon.com/Multipliers-Best-Leaders-Make-Everyone/dp/0061964395',
  };
  return {
    type: 'reinforcement',
    method: 'Manager Tools — Specific Positive Feedback',
    script: `I want to give you direct feedback: your morale and engagement are carrying the team right now, and that matters more than most people know. Thank you for that.`,
    sourceTitle: 'The Making of a Manager — Julie Zhuo',
    sourceUrl: 'https://www.amazon.com/Making-Manager-What-Everyone-Looks/dp/0735219567',
  };
}

const RISK_INTERVENTIONS: Record<string, Intervention> = {
  'High Burnout Risk': {
    type: 'correction',
    method: 'Maslach Burnout Inventory — Workload Recovery',
    script: `I'm blocking Friday afternoon for you — no meetings, no pings, protected heads-down time. No need to reply.`,
    sourceTitle: 'Beating Burnout — HBR (Maslach & Leiter)',
    sourceUrl: 'https://hbr.org/2016/11/beating-burnout',
  },
  'Early Overload': {
    type: 'correction',
    method: 'Essentialism — Protect Capacity Before Crisis',
    script: `I'm pulling the Thursday standup off your calendar this week. Use that time however you need it.`,
    sourceTitle: 'Essentialism — Greg McKeown',
    sourceUrl: 'https://www.amazon.com/Essentialism-Disciplined-Pursuit-Greg-McKeown/dp/0804137382',
  },
  'Siloed': {
    type: 'correction',
    method: 'Five Dysfunctions — Rebuild Team Connection',
    script: `I posted something in #general that connects to what you've been working on. I'd value your perspective — no pressure.`,
    sourceTitle: 'Five Dysfunctions of a Team — Patrick Lencioni',
    sourceUrl: 'https://www.amazon.com/Five-Dysfunctions-Team-Leadership-Fable/dp/0787960756',
  },
  'Withholding': {
    type: 'correction',
    method: 'Psychological Safety — Create Space to Speak',
    script: `I made a call last sprint without enough input — that's on me. I want to hear what you would have done differently.`,
    sourceTitle: 'The Fearless Organization — Amy Edmondson',
    sourceUrl: 'https://www.amazon.com/Fearless-Organization-Psychological-Workplace-Innovation/dp/1119477247',
  },
  'Blocked': {
    type: 'correction',
    method: "Intent-Based Leadership — Remove Obstacles Directly",
    script: `I'm personally clearing the access issue for you today. You shouldn't be the one fighting that battle.`,
    sourceTitle: 'Turn the Ship Around — David Marquet',
    sourceUrl: 'https://www.amazon.com/Turn-Ship-Around-Turning-Followers/dp/1591846404',
  },
  'Friction': {
    type: 'correction',
    method: 'Multipliers — Eliminate Unnecessary Friction',
    script: `I'm removing those 3 extra approval steps starting today. That friction shouldn't fall on you.`,
    sourceTitle: 'Multipliers — Liz Wiseman',
    sourceUrl: 'https://www.amazon.com/Multipliers-Best-Leaders-Make-Everyone/dp/0061964395',
  },
};

function getIntervention(m: TeamMember): Intervention {
  if (!m.primaryRisk) return getPositiveIntervention(m);
  for (const [k, v] of Object.entries(RISK_INTERVENTIONS)) {
    if (m.primaryRisk.includes(k) || k.includes(m.primaryRisk)) return v;
  }
  return getPositiveIntervention(m);
}

function getRiskDescription(m: TeamMember): string {
  if (!m.primaryRisk) {
    const avg = Math.round((m.metrics.bandwidth + m.metrics.trust + m.metrics.process + m.metrics.morale) / 4);
    return `All signals are in a healthy range (avg ${avg}/100)${m.trend === 'improving' ? ' and trending upward' : ''}. This is a good moment for positive reinforcement.`;
  }
  const issues: string[] = [];
  if (m.metrics.bandwidth < 50) issues.push(`bandwidth critically low (${m.metrics.bandwidth}/100)`);
  else if (m.metrics.bandwidth < 70) issues.push(`bandwidth strained (${m.metrics.bandwidth}/100)`);
  if (m.metrics.trust < 50) issues.push(`trust signals very low (${m.metrics.trust}/100)`);
  else if (m.metrics.trust < 70) issues.push(`trust signals reduced (${m.metrics.trust}/100)`);
  if (m.metrics.process < 50) issues.push(`process friction high (${m.metrics.process}/100)`);
  else if (m.metrics.process < 70) issues.push(`process friction detected (${m.metrics.process}/100)`);
  if (m.trend === 'declining') issues.push('scores declining over the past 7 days');
  return issues.length
    ? `${m.primaryRisk}: ${issues.join(', ')}.`
    : `${m.primaryRisk} pattern detected from behavioral signals.`;
}

const ProgressBar: React.FC<{ value: number }> = ({ value }) => {
  const color =
    value < 50 ? 'bg-error' :
    value < 70 ? 'bg-brand-gold' :
                 'bg-emerald-500';
  return (
    <div className="w-16 h-1.5 bg-surface-container-high rounded-full overflow-hidden">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
    </div>
  );
};


export const TeamPulse: React.FC<TeamPulseProps> = ({ members, alerts = [], search = '', onAddMember, onRemoveMember }) => {
  const [expandedId, setExpandedId]   = useState<string | null>(null);
  const [copiedId, setCopied]         = useState<string | null>(null);
  const [showAddModal, setShowAdd]    = useState(false);
  const [confirmDelete, setConfirmDel] = useState<TeamMember | null>(null);

  const filtered = [...members]
    .sort((a, b) => a.metrics.morale - b.metrics.morale)
    .filter(m =>
      !search ||
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.role.toLowerCase().includes(search.toLowerCase())
    );

  const copy = async (id: string, script: string) => {
    await navigator.clipboard.writeText(script).catch(() => {});
    setCopied(id);
    setTimeout(() => setCopied(null), 2500);
  };

  const toggle = (id: string) => setExpandedId(prev => prev === id ? null : id);

  return (
    <section className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden">

      {/* Header */}
      <div className="p-lg border-b border-outline-variant flex justify-between items-center gap-md">
        <div>
          <p className="text-label-caps text-on-surface-variant uppercase">Team Vital Signs</p>
          <h3 className="text-headline-md">Individual Breakdown</h3>
        </div>
        <div className="flex items-center gap-sm">
          <span className="text-label-caps text-on-surface-variant bg-surface-container-low px-sm py-xs rounded border border-outline-variant">
            {filtered.length} of {members.length} members
          </span>
          {onAddMember && (
            <button
              onClick={() => setShowAdd(true)}
              className="flex items-center gap-xs px-md py-xs bg-primary text-on-primary text-label-caps font-bold rounded-lg hover:opacity-90 transition-opacity active:scale-95"
            >
              <span className="material-symbols-outlined text-[16px]">person_add</span>
              Add Employee
            </button>
          )}
        </div>
      </div>

      {/* Table — relative wrapper so the fade overlay is positioned inside */}
      <div className="relative">
        <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-surface-container-low">
            <tr>
              <th className="w-1 p-0" />
              {['MEMBER','BANDWIDTH','TRUST','PROCESS'].map(h => (
                <th key={h} className="px-md py-sm text-label-caps text-on-surface-variant font-bold whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {filtered.map(member => {
              const isExpanded = expandedId === member.id;
              const intervention = getIntervention(member);

              const isCritical = member.primaryRisk &&
                (member.primaryRisk.includes('High') || member.primaryRisk.includes('Blocked') || member.primaryRisk.includes('Siloed'));
              const isWarning = member.primaryRisk && !isCritical;
              const stripColor = isCritical ? 'bg-error' : isWarning ? 'bg-brand-gold' : 'bg-emerald-500';

              return (
                <React.Fragment key={member.id}>
                  <tr
                    className="group hover:bg-surface-bright transition-colors cursor-pointer"
                    onClick={() => toggle(member.id)}
                    title="Click to see check-in details"
                  >
                    {/* Risk color strip */}
                    <td className={`w-1 p-0 ${stripColor}`} />

                    {/* Member */}
                    <td className="px-md py-sm">
                      <div className="flex items-center gap-sm">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ${
                          isCritical ? 'bg-error' : isWarning ? 'bg-brand-gold' : 'bg-emerald-500'
                        }`}>
                          {member.initials}
                        </div>
                        <div>
                          <p className="text-body-sm font-bold whitespace-nowrap">{member.name}</p>
                          <p className="text-label-caps text-on-surface-variant uppercase">{member.role}</p>
                        </div>
                      </div>
                    </td>

                    {/* Bars */}
                    <td className="px-md py-sm"><ProgressBar value={member.metrics.bandwidth} /></td>
                    <td className="px-md py-sm"><ProgressBar value={member.metrics.trust} /></td>
                    <td className="px-md py-sm">
                      <div className="flex items-center gap-sm">
                        <ProgressBar value={member.metrics.process} />
                        <span className={`material-symbols-outlined text-[16px] text-on-surface-variant transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
                          expand_more
                        </span>
                        {onRemoveMember && (
                          <button
                            onClick={e => { e.stopPropagation(); setConfirmDel(member); }}
                            title="Remove from roster"
                            className="opacity-0 group-hover:opacity-100 transition-opacity ml-auto p-0.5 text-on-surface-variant hover:text-error rounded"
                          >
                            <span className="material-symbols-outlined text-[16px]">person_remove</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>

                  {/* Expanded check-in detail */}
                  {isExpanded && (
                    <tr className="bg-surface-bright">
                      <td className={`w-1 p-0 ${stripColor}`} />
                      <td colSpan={5} className="px-lg pb-lg pt-md">
                        <div className="ml-10 space-y-md">

                          {/* Status read */}
                          <div>
                            <p className="text-label-caps text-on-surface-variant uppercase mb-xs">What's Happening</p>
                            <p className="text-body-sm text-on-surface">{getRiskDescription(member)}</p>
                          </div>

                          {/* Intervention */}
                          <div>
                            <div className="flex items-center justify-between mb-sm">
                              <p className="text-label-caps text-on-surface-variant uppercase">
                                {intervention.type === 'reinforcement' ? 'Positive Reinforcement' : 'Suggested Intervention'}
                              </p>
                              <span className={`text-label-caps font-bold px-sm py-xs rounded uppercase ${
                                intervention.type === 'reinforcement'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-error-container text-on-error-container'
                              }`}>
                                {intervention.type === 'reinforcement' ? 'Reinforce' : 'Act Now'}
                              </span>
                            </div>

                            {/* Method label */}
                            <p className="text-label-caps text-secondary font-bold mb-sm">{intervention.method}</p>

                            {/* Script */}
                            <p className="text-body-md text-on-surface italic bg-surface-container-low border border-outline-variant rounded-lg p-md leading-relaxed">
                              "{intervention.script}"
                            </p>

                            <div className="flex items-center gap-md mt-sm">
                              <button
                                onClick={e => { e.stopPropagation(); copy(member.id, intervention.script); }}
                                className={`text-label-caps font-bold px-sm py-xs rounded transition-colors ${
                                  copiedId === member.id
                                    ? 'bg-secondary/10 text-secondary'
                                    : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest'
                                }`}
                              >
                                {copiedId === member.id ? '✓ COPIED' : 'COPY SCRIPT'}
                              </button>

                              {/* Source citation */}
                              <a
                                href={intervention.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={e => e.stopPropagation()}
                                className="flex items-center gap-xs text-label-caps text-secondary hover:text-on-surface underline underline-offset-2 transition-colors"
                              >
                                <span className="material-symbols-outlined text-[12px]">menu_book</span>
                                {intervention.sourceTitle}
                              </a>
                            </div>
                          </div>

                          {/* Matched AI alerts */}
                          {(() => {
                            const matched = matchAlerts(member, alerts);
                            if (!matched.length) return null;
                            return (
                              <div>
                                <p className="text-label-caps text-on-surface-variant uppercase mb-sm">Active Signals</p>
                                <div className="space-y-sm">
                                  {matched.map((alert, i) => (
                                    <div key={i} onClick={e => e.stopPropagation()}>
                                      <AlertCard alert={alert} />
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })()}

                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}

            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-lg py-xl text-center text-body-sm text-on-surface-variant">
                  No members match "{search}"
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
        {/* Right-edge fade — signals hidden content when table overflows */}
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-surface-container-lowest to-transparent" />
      </div>

      {showAddModal && (
        <AddEmployeeModal
          onClose={() => setShowAdd(false)}
          onAdd={m => { onAddMember?.(m); }}
        />
      )}

      {confirmDelete && (
        <DeleteConfirm
          name={confirmDelete.name}
          onConfirm={() => { onRemoveMember?.(confirmDelete.id); setConfirmDel(null); }}
          onCancel={() => setConfirmDel(null)}
        />
      )}
    </section>
  );
};
