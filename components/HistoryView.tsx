import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { AnalysisMetrics } from '../types';

interface HistoryViewProps {
  metrics: AnalysisMetrics;
}

const STAT_ITEMS = (metrics: AnalysisMetrics) => [
  {
    label: 'After-Hours Activity',
    value: `${metrics.afterHoursPercentage.toFixed(1)}%`,
    description: 'Messages sent outside working hours',
    warn: metrics.afterHoursPercentage > 20,
  },
  {
    label: 'DM / Public Ratio',
    value: metrics.dmToPublicRatio.toFixed(2),
    description: 'Private vs. open channel messages',
    warn: metrics.dmToPublicRatio > 1.5,
  },
  {
    label: 'Avg Reply Time',
    value: `${metrics.avgReplyTimeMinutes.toFixed(0)} min`,
    description: 'Average response time across channels',
    warn: metrics.avgReplyTimeMinutes > 60,
  },
  {
    label: 'Total Messages',
    value: metrics.totalMessages.toLocaleString(),
    description: 'Signal volume this cycle',
    warn: false,
  },
];

export const HistoryView: React.FC<HistoryViewProps> = ({ metrics }) => {
  return (
    <div className="py-6">
      <div className="mb-6">
        <p className="text-[10px] text-brand-blue uppercase tracking-widest font-bold mb-0.5">Signal Log</p>
        <h2 className="text-xl font-bold text-slate-800 uppercase tracking-wide">History</h2>
        <p className="text-sm text-slate-500 mt-1">7-day trend across all team dimensions.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {STAT_ITEMS(metrics).map(stat => (
          <div key={stat.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <p className="text-[10px] uppercase tracking-wide text-slate-400 font-bold mb-1">{stat.label}</p>
            <p className={`text-2xl font-bold ${stat.warn ? 'text-brand-orange' : 'text-slate-800'}`}>{stat.value}</p>
            <p className="text-xs text-slate-400 mt-1 leading-tight">{stat.description}</p>
          </div>
        ))}
      </div>

      {/* Trend chart */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <div>
            <p className="text-[10px] text-brand-blue uppercase tracking-widest font-bold mb-0.5">Bandwidth · Trust · Process · Morale</p>
            <h3 className="text-base font-bold text-slate-800 uppercase tracking-wide">7-Day Trend</h3>
          </div>
          <span className="text-xs text-slate-400 bg-slate-50 px-2 py-1 rounded border border-slate-100">
            {metrics.dominantPattern}
          </span>
        </div>
        <div className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={metrics.trends}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '16px' }} />
              <Line type="monotone" dataKey="Bandwidth" stroke="#F26835" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
              <Line type="monotone" dataKey="Trust" stroke="#D99923" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
              <Line type="monotone" dataKey="Process" stroke="#049DD9" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
              <Line type="monotone" dataKey="Morale" stroke="#10b981" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Friction keywords */}
      {metrics.frictionKeywordsDetected.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 mt-4">
          <p className="text-[10px] text-brand-orange uppercase tracking-widest font-bold mb-3">Friction Keywords Detected</p>
          <div className="flex flex-wrap gap-2">
            {metrics.frictionKeywordsDetected.map(kw => (
              <span key={kw} className="px-2.5 py-1 bg-brand-orange/5 text-brand-orange text-xs font-medium rounded-full border border-brand-orange/20">
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
