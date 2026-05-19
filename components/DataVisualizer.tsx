import React, { useState } from 'react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip,
  LineChart, Line, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { AnalysisMetrics } from '../types';
import { MetricReadout } from './MetricReadout';

interface DataVisualizerProps {
  metrics: AnalysisMetrics;
}

export const DataVisualizer: React.FC<DataVisualizerProps> = ({ metrics }) => {
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm h-full flex flex-col relative">
      {/* Header */}
      <div className="mb-2 flex justify-between items-start">
        <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Signal Strength</h3>
            <p className="text-xl font-bold text-brand-navy">{metrics.dominantPattern}</p>
        </div>
        <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
            metrics.radarData.some(m => m.A < 50) ? 'bg-brand-orange/10 text-brand-orange' : 'bg-emerald-100 text-emerald-600'
        }`}>
            {metrics.radarData.some(m => m.A < 50) ? 'Risk Detected' : 'Stable'}
        </span>
      </div>

      {/* Radar Chart */}
      <div className="flex items-center gap-4 text-xs text-slate-500 mb-1">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-0.5 bg-brand-navy rounded"></div>
          <span>Current</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-0.5 bg-slate-400 rounded" style={{ borderTop: '2px dashed #94a3b8', background: 'none', height: 0 }}></div>
          <span>7-Day Avg</span>
        </div>
      </div>
      <div className="h-[220px] w-full overflow-hidden">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="65%" data={metrics.radarData}>
            <PolarGrid stroke="#e2e8f0" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
            <Radar
              name="Current"
              dataKey="A"
              stroke="#03588C"
              strokeWidth={2}
              fill="#03588C"
              fillOpacity={0.2}
            />
            <Radar
              name="7-Day Avg"
              dataKey="B"
              stroke="#94a3b8"
              strokeWidth={2}
              strokeDasharray="4 4"
              fill="#94a3b8"
              fillOpacity={0.1}
            />
            <Tooltip
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                itemStyle={{ color: '#1e293b', fontWeight: 'bold' }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Current Metrics Grid - Interactive */}
      <div className="grid grid-cols-2 gap-3 mt-2 mb-6">
        {metrics.radarData.map((metric) => (
            <button 
                key={metric.subject} 
                onClick={() => setSelectedMetric(metric.subject)}
                className="flex justify-between items-center border-b border-slate-50 pb-1 group hover:bg-slate-50 transition-colors rounded px-2 py-1 cursor-pointer text-left"
            >
                <div className="flex items-center gap-1">
                    <span className="text-xs text-slate-500 group-hover:text-brand-navy font-medium transition-colors">{metric.subject}</span>
                    <svg className="w-3 h-3 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <div className="text-right">
                    <span className={`text-xs font-bold block ${
                        metric.A < 50 ? 'text-brand-orange' : metric.A < 75 ? 'text-brand-gold' : 'text-emerald-600'
                    }`}>
                        {metric.A}
                    </span>
                    <span className="text-xs text-slate-400">Avg: {metric.B}</span>
                </div>
            </button>
        ))}
      </div>

      {/* Historical Trend Chart */}
      <div className="pt-4 border-t border-slate-100 flex-grow flex flex-col">
        <div className="flex justify-between items-center mb-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">7-Day Trend</h4>
        </div>
        <div className="w-full h-[140px] overflow-hidden">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={metrics.trends}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9"/>
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 9, fill: '#94a3b8'}} />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '11px' }}
                    />
                    <Line type="monotone" dataKey="Bandwidth" stroke="#F26835" strokeWidth={2} dot={false} activeDot={{r: 4}} />
                    <Line type="monotone" dataKey="Trust" stroke="#D99923" strokeWidth={2} dot={false} activeDot={{r: 4}} />
                    <Line type="monotone" dataKey="Process" stroke="#049DD9" strokeWidth={2} dot={false} activeDot={{r: 4}} />
                    <Line type="monotone" dataKey="Morale" stroke="#10b981" strokeWidth={2} dot={false} activeDot={{r: 4}} />
                </LineChart>
            </ResponsiveContainer>
        </div>
        <div className="flex justify-between mt-2 px-2">
             <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-brand-orange"></div><span className="text-xs text-slate-500">Bandwidth</span></div>
             <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-brand-gold"></div><span className="text-xs text-slate-500">Trust</span></div>
             <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-brand-blue"></div><span className="text-xs text-slate-500">Process</span></div>
             <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500"></div><span className="text-xs text-slate-500">Morale</span></div>
        </div>
      </div>

      {/* Metric Readout Modal */}
      {selectedMetric && (
        <MetricReadout 
            metric={selectedMetric}
            score={metrics.radarData.find(m => m.subject === selectedMetric)?.A || 0}
            trendData={metrics.trends}
            onClose={() => setSelectedMetric(null)}
        />
      )}
    </div>
  );
};