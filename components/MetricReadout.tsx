import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendData } from '../types';

interface MetricReadoutProps {
  metric: string;
  score: number;
  trendData: TrendData[];
  onClose: () => void;
}

const METRIC_DEFINITIONS: Record<string, { description: string; signal: string; why: string }> = {
  Bandwidth: {
    description: "Measures the team's capacity to work within standard hours without borrowing time from personal lives.",
    signal: "Tracks 'Midnight Oil' patterns: Volume of messages sent after 6 PM or before 6 AM.",
    why: "Chronic low bandwidth is the leading indicator of burnout and attrition."
  },
  Trust: {
    description: "Measures psychological safety and the willingness to collaborate publicly.",
    signal: "Tracks 'Radio Silence': The ratio of private DMs vs. Public Channel messages.",
    why: "High DM volume suggests problems are being hidden due to fear or lack of safety."
  },
  Process: {
    description: "Measures the operational friction caused by tools, access, and workflows.",
    signal: "Tracks 'Help Desk' keywords like 'Access', 'Permissions', 'Slow', 'Login', 'Broken'.",
    why: "Process friction kills momentum and frustrates high performers more than anyone else."
  },
  Morale: {
    description: "A composite score of overall team energy and engagement.",
    signal: "Weighted average of Bandwidth, Trust, and Process scores.",
    why: "Low morale precedes missed deadlines and quality issues."
  }
};

export const MetricReadout: React.FC<MetricReadoutProps> = ({ metric, score, trendData, onClose }) => {
  const definition = METRIC_DEFINITIONS[metric] || { description: "Metric analysis.", signal: "N/A", why: "N/A" };
  
  const getColor = (s: number) => s < 50 ? '#ef4444' : s < 75 ? '#f59e0b' : '#10b981'; // Red, Amber, Emerald
  const color = getColor(score);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="relative p-6 border-b border-slate-100">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          
          <div className="flex items-center gap-3 mb-2">
             <h2 className="text-2xl font-bold text-slate-800">{metric}</h2>
             <span 
                className="px-3 py-1 rounded-full text-sm font-bold border"
                style={{ color: color, borderColor: `${color}30`, backgroundColor: `${color}10` }}
             >
                Score: {score}/100
             </span>
          </div>
          <p className="text-slate-500 text-sm">{definition.description}</p>
        </div>

        <div className="p-6 space-y-6">
            
            {/* Chart Section */}
            <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">7-Day Trend</h3>
                <div className="h-[160px] w-full border border-slate-100 rounded-xl bg-slate-50 p-2">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={trendData}>
                            <defs>
                                <linearGradient id={`color${metric}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor={color} stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                            <YAxis hide domain={[0, 100]} />
                            <Tooltip 
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                            />
                            <Area 
                                type="monotone" 
                                dataKey={metric} // Looks for 'Bandwidth', 'Trust', etc in trendData
                                stroke={color} 
                                fillOpacity={1} 
                                fill={`url(#color${metric})`} 
                                strokeWidth={3}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Analysis Section */}
            <div className="grid grid-cols-1 gap-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2 mb-1">
                        <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        <h4 className="text-xs font-bold text-slate-700 uppercase">The Signal</h4>
                    </div>
                    <p className="text-sm text-slate-600">{definition.signal}</p>
                </div>

                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                     <div className="flex items-center gap-2 mb-1">
                        <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                        <h4 className="text-xs font-bold text-slate-700 uppercase">Why it matters</h4>
                    </div>
                    <p className="text-sm text-slate-600">{definition.why}</p>
                </div>
            </div>

        </div>

        <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-end">
            <button 
                onClick={onClose}
                className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
            >
                Close Readout
            </button>
        </div>
      </div>
    </div>
  );
};