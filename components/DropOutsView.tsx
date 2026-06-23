import React, { useState } from 'react';
import { TeamMember } from '../types';

interface DropOutsViewProps {
  members: TeamMember[];
}

const CHECK_IN_SCRIPTS: Record<string, string> = {
  'High Burnout Risk': "I'm blocking Friday afternoon for you — no meetings, no pings, protected heads-down time. No need to reply.",
  'Early Overload': "I'm pulling the Thursday standup off your calendar this week. Use that time however you need it.",
  'Siloed': "I posted something in #general that I think connects to what you've been working on. I'd value your perspective there, no pressure.",
  'Withholding': "I made a call last sprint without enough input — that's on me. I want to hear what you would have done differently.",
  'Blocked': "I'm personally clearing the access issue for you today. You shouldn't be the one fighting that battle.",
  'Declining': "I noticed the last few weeks have been heavier. I'm cancelling our next 1:1 and replacing it with a 30-min walk — no agenda, no notes.",
};

const DEFAULT_SCRIPT = "I've been watching the signals and I want to make sure you have what you need. I'm clearing one thing from your plate this week — I'll let you know what.";

function getRiskScript(risk: string | null): string {
  if (!risk) return DEFAULT_SCRIPT;
  for (const [key, script] of Object.entries(CHECK_IN_SCRIPTS)) {
    if (risk.includes(key) || key.includes(risk)) return script;
  }
  return DEFAULT_SCRIPT;
}

const BAR_COLOR: Record<string, string> = {
  low: 'bg-brand-orange',
  mid: 'bg-brand-gold',
  high: 'bg-emerald-500',
};
function barColor(n: number) {
  return n < 50 ? BAR_COLOR.low : n < 70 ? BAR_COLOR.mid : BAR_COLOR.high;
}

const MemberCard: React.FC<{ member: TeamMember }> = ({ member }) => {
  const [copied, setCopied] = useState(false);
  const script = getRiskScript(member.primaryRisk);

  const copy = async () => {
    await navigator.clipboard.writeText(script).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-sm font-bold text-white ${
            member.primaryRisk ? 'bg-brand-orange' : 'bg-brand-blue'
          }`}>
            {member.initials}
          </div>
          <div>
            <p className="font-bold text-slate-800">{member.name}</p>
            <p className="text-xs text-slate-400">{member.role}</p>
          </div>
        </div>
        {member.primaryRisk && (
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-brand-orange/10 text-brand-orange border border-brand-orange/20 whitespace-nowrap">
            {member.primaryRisk}
          </span>
        )}
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        {(['bandwidth', 'trust', 'process'] as const).map(key => (
          <div key={key}>
            <div className="flex justify-between mb-1">
              <span className="text-[10px] uppercase tracking-wide text-slate-400 font-bold">{key}</span>
              <span className="text-[10px] font-bold text-slate-500">{member.metrics[key]}</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5">
              <div className={`h-1.5 rounded-full ${barColor(member.metrics[key])}`} style={{ width: `${member.metrics[key]}%` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Suggested check-in */}
      <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
        <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1.5">Suggested check-in</p>
        <p className="text-sm text-slate-700 italic leading-relaxed">"{script}"</p>
        <button
          onClick={copy}
          className={`mt-2 text-xs font-bold px-3 py-1.5 rounded transition-colors ${
            copied
              ? 'bg-emerald-100 text-emerald-600'
              : 'bg-brand-navy/5 text-brand-navy hover:bg-brand-navy/10'
          }`}
        >
          {copied ? '✓ Copied' : 'Copy Script'}
        </button>
      </div>
    </div>
  );
};

export const DropOutsView: React.FC<DropOutsViewProps> = ({ members }) => {
  const atRisk = members.filter(m => m.primaryRisk !== null || m.trend === 'declining');
  const healthy = members.filter(m => m.primaryRisk === null && m.trend !== 'declining');

  return (
    <div className="max-w-4xl mx-auto py-6">
      <div className="mb-6">
        <p className="text-[10px] text-brand-blue uppercase tracking-widest font-bold mb-0.5">Attention Needed</p>
        <h2 className="text-xl font-bold text-slate-800 uppercase tracking-wide">Drop-Outs</h2>
        <p className="text-sm text-slate-500 mt-1">Members showing withdrawal, overload, or disconnection signals.</p>
      </div>

      {atRisk.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
          <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-3">
            <svg className="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          </div>
          <p className="font-bold text-slate-700">No drop-out signals detected</p>
          <p className="text-sm text-slate-400 mt-1">All members are trending stable or improving.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {atRisk.map(m => <MemberCard key={m.id} member={m} />)}
        </div>
      )}

      {healthy.length > 0 && (
        <div className="mt-8">
          <p className="text-xs uppercase tracking-wider text-slate-400 font-bold mb-3">Stable Members</p>
          <div className="flex flex-wrap gap-2">
            {healthy.map(m => (
              <span key={m.id} className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-full border border-slate-200 text-sm text-slate-600">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-[9px] font-bold">{m.initials}</span>
                {m.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
