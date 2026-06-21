import React from 'react';
import { TeamMember } from '../types';

const SOURCE_BADGE: Record<string, { label: string; className: string }> = {
  slack:     { label: '#', className: 'bg-purple-900/40 text-purple-300 border-purple-700' },
  teams:     { label: 'T', className: 'bg-blue-900/40 text-blue-300 border-blue-700' },
  google:    { label: 'G', className: 'bg-green-900/40 text-green-300 border-green-700' },
  simulated: { label: '~', className: 'bg-slate-700 text-slate-400 border-slate-600' },
};

interface TeamPulseProps {
  members: TeamMember[];
}

export const TeamPulse: React.FC<TeamPulseProps> = ({ members }) => {
  
  // Sort members by Risk (lowest morale first) to highlight attention needs
  const sortedMembers = [...members].sort((a, b) => a.metrics.morale - b.metrics.morale);

  const getBarColor = (score: number) => {
    if (score < 50) return 'bg-brand-orange';
    if (score < 70) return 'bg-brand-gold';
    return 'bg-emerald-500';
  };

  const getTrendIcon = (trend: 'stable' | 'declining' | 'improving') => {
    switch (trend) {
      case 'improving':
        return <svg className="w-3 h-3 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>;
      case 'declining':
        return <svg className="w-3 h-3 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" /></svg>;
      default:
        return <svg className="w-3 h-3 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14" /></svg>;
    }
  };
  
  const getRiskColor = (risk: string | null) => {
    if (!risk) return 'bg-emerald-50 text-emerald-600 border-emerald-100';
    // Critical Risks
    if (risk.includes('High') || risk.includes('Risk') || risk.includes('Siloed') || risk.includes('Blocked')) {
        return 'bg-brand-orange/10 text-brand-orange border-brand-orange/30';
    }
    // Early Warnings (Friction, Withholding, Early Overload)
    return 'bg-brand-gold/10 text-brand-gold border-brand-gold/30';
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm h-full flex flex-col">
      <div className="p-5 border-b border-slate-100 flex justify-between items-center">
         <div>
            <h3 className="text-lg font-bold text-slate-800">Team Vital Signs</h3>
            <p className="text-xs text-slate-400">Individual breakdown & support needs</p>
         </div>
         <div className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded">
            {members.length} Active Members
         </div>
      </div>
      
      <div className="overflow-y-auto flex-1 min-h-0 p-2">
         <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-xs uppercase text-slate-400 font-bold sticky top-0">
                <tr>
                    <th className="px-4 py-2 rounded-l-lg">Member</th>
                    <th className="px-2 py-2">Bandwidth</th>
                    <th className="px-2 py-2">Trust</th>
                    <th className="px-2 py-2">Process</th>
                    <th className="px-2 py-2 text-right rounded-r-lg">Status</th>
                </tr>
            </thead>
            <tbody className="text-sm">
                {sortedMembers.map(member => (
                    <tr key={member.id} className="border-b border-slate-50 hover:bg-brand-blue/10 transition-colors group">
                        <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                                <div className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-sm ${
                                    member.primaryRisk ? (getRiskColor(member.primaryRisk).includes('orange') ? 'bg-brand-orange' : 'bg-brand-gold') : 'bg-brand-blue'
                                }`}>
                                    {member.initials}
                                </div>
                                <div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="font-bold text-slate-700">{member.name}</span>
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
                                    <div className="text-xs text-slate-400">{member.role}</div>
                                </div>
                            </div>
                        </td>
                        
                        {/* Bandwidth Bar */}
                        <td className="px-2 py-3 w-1/5">
                            <div className="flex items-center gap-2">
                                <div className="w-full bg-slate-100 rounded-full h-1.5">
                                    <div
                                        className={`h-1.5 rounded-full ${getBarColor(member.metrics.bandwidth)}`}
                                        style={{ width: `${member.metrics.bandwidth}%` }}
                                    ></div>
                                </div>
                                <span className="text-xs font-medium text-slate-400 min-w-[22px] text-right">{member.metrics.bandwidth}</span>
                            </div>
                        </td>

                        {/* Trust Bar */}
                        <td className="px-2 py-3 w-1/5">
                            <div className="flex items-center gap-2">
                                <div className="w-full bg-slate-100 rounded-full h-1.5">
                                    <div
                                        className={`h-1.5 rounded-full ${getBarColor(member.metrics.trust)}`}
                                        style={{ width: `${member.metrics.trust}%` }}
                                    ></div>
                                </div>
                                <span className="text-xs font-medium text-slate-400 min-w-[22px] text-right">{member.metrics.trust}</span>
                            </div>
                        </td>

                        {/* Process Bar */}
                        <td className="px-2 py-3 w-1/5">
                            <div className="flex items-center gap-2">
                                <div className="w-full bg-slate-100 rounded-full h-1.5">
                                    <div
                                        className={`h-1.5 rounded-full ${getBarColor(member.metrics.process)}`}
                                        style={{ width: `${member.metrics.process}%` }}
                                    ></div>
                                </div>
                                <span className="text-xs font-medium text-slate-400 min-w-[22px] text-right">{member.metrics.process}</span>
                            </div>
                        </td>

                        {/* Status Pill & Trend */}
                        <td className="px-2 py-3 text-right">
                            <div className="flex items-center justify-end gap-2">
                                <div title={`Trend: ${member.trend}`} className="flex items-center justify-center w-6 h-6 rounded-full">
                                   {getTrendIcon(member.trend)}
                                </div>
                                
                                {member.primaryRisk ? (
                                    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap min-w-[110px] justify-center ${getRiskColor(member.primaryRisk)}`}>
                                        {member.primaryRisk}
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 min-w-[110px] justify-center">
                                        Stable
                                    </span>
                                )}
                            </div>
                        </td>
                    </tr>
                ))}
            </tbody>
         </table>
      </div>
    </div>
  );
};