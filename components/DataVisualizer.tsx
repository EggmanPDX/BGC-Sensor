import React, { useState } from 'react';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer,
  LineChart, Line, Tooltip, Legend,
} from 'recharts';
import { AnalysisMetrics } from '../types';
import { MetricReadout } from './MetricReadout';

interface DataVisualizerProps {
  metrics: AnalysisMetrics;
}

// Colors for sparkline lines (matching the HTML reference)
const LINE_COLORS = {
  Bandwidth: '#00668a',
  Trust:     '#10b981',
  Process:   '#f59e0b',
  Morale:    '#6366f1',
};

function pctChange(a: number, b: number): string {
  if (b === 0) return '0%';
  const diff = Math.round(((a - b) / b) * 100);
  return (diff >= 0 ? '+' : '') + diff + '%';
}

export const DataVisualizer: React.FC<DataVisualizerProps> = ({ metrics }) => {
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);
  const hasRisk = metrics.radarData.some(m => m.A < 50);

  return (
    <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg">

      {/* Header */}
      <div className="flex justify-between items-center mb-lg">
        <div>
          <p className="text-label-caps text-on-surface-variant uppercase">Team Dimensions</p>
          <h3 className="text-headline-md">Signal Analysis</h3>
        </div>
        <div className="flex gap-sm items-center">
          <span className="flex items-center gap-xs px-sm py-xs bg-surface-container-high rounded-full text-label-caps text-on-surface-variant">
            <span className="w-2 h-2 rounded-full bg-primary inline-block" /> CURRENT
          </span>
          <span className="flex items-center gap-xs px-sm py-xs border border-outline-variant rounded-full text-label-caps text-on-surface-variant">
            <span className="w-2 h-2 rounded-full border border-primary inline-block" style={{ borderStyle: 'dashed' }} /> 7D AVG
          </span>
          <span className={`px-sm py-xs rounded text-label-caps font-bold ${
            hasRisk ? 'bg-error-container text-on-error-container' : 'bg-surface-container-high text-on-surface-variant'
          }`}>
            {hasRisk ? 'Risk Detected' : 'Stable'}
          </span>
        </div>
      </div>

      {/* Radar + Metrics grid */}
      <div className="flex flex-col md:flex-row gap-xl items-start">

        {/* Radar chart — open rectangular container so labels never clip */}
        <div className="radar-grid shrink-0 w-72 h-64 rounded-xl border border-outline-variant">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart
              cx="50%" cy="50%"
              outerRadius="58%"
              data={metrics.radarData}
              margin={{ top: 20, right: 30, bottom: 20, left: 30 }}
            >
              <PolarGrid stroke="#c6c6cd" />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fill: '#45464d', fontSize: 11, fontWeight: 700, letterSpacing: '0.04em' }}
              />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: '6px', border: '1px solid #c6c6cd', fontSize: '12px', fontFamily: 'Hanken Grotesk' }}
                formatter={(val: number, name: string) => [`${val}/100`, name]}
              />
              <Radar name="Current" dataKey="A" stroke="#000000" strokeWidth={2} fill="#000000" fillOpacity={0.07} />
              <Radar name="7-Day Avg" dataKey="B" stroke="#00668a" strokeWidth={1.5} strokeDasharray="5 3" fill="#00668a" fillOpacity={0.04} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* 2×2 metrics grid — each card is a button that opens MetricReadout */}
        <div className="flex-grow grid grid-cols-2 gap-md w-full">
          {metrics.radarData.map(metric => {
            const change = pctChange(metric.A, metric.B);
            const isDown = metric.A < metric.B;
            return (
              <button
                key={metric.subject}
                onClick={() => setSelectedMetric(metric.subject)}
                className="p-md bg-surface-container-low rounded-lg text-left hover:bg-surface-container transition-colors group"
                title={`Click to explore ${metric.subject} in detail`}
              >
                <div className="flex justify-between items-start mb-xs">
                  <p className="text-label-caps text-on-surface-variant">{metric.subject.toUpperCase()}</p>
                  <span className={`text-label-caps font-bold ${isDown ? 'text-error' : 'text-secondary'}`}>
                    {change}
                  </span>
                </div>
                <p className="text-display-lg font-data-mono">{metric.A}</p>
                <p className="text-label-caps text-on-surface-variant/60 mt-xs group-hover:text-secondary transition-colors">
                  → details
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sparkline trend */}
      <div className="mt-lg pt-lg border-t border-outline-variant">
        <div className="flex justify-between items-center mb-sm">
          <p className="text-label-caps text-on-surface-variant uppercase">7-Day Trend</p>
          <div className="flex gap-md">
            {(Object.entries(LINE_COLORS) as [string, string][]).map(([key, color]) => (
              <span key={key} className="flex items-center gap-xs text-label-caps text-on-surface-variant/60">
                <span className="w-3 h-0.5 inline-block rounded" style={{ background: color }} />
                {key}
              </span>
            ))}
          </div>
        </div>
        <div className="h-16 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={metrics.trends} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
              <Tooltip
                contentStyle={{ borderRadius: '4px', border: '1px solid #c6c6cd', fontSize: '11px', fontFamily: 'Hanken Grotesk' }}
              />
              {(Object.entries(LINE_COLORS) as [string, string][]).map(([key, color]) => (
                <Line key={key} type="monotone" dataKey={key} stroke={color} strokeWidth={1.5} dot={false} activeDot={{ r: 3 }} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {selectedMetric && (
        <MetricReadout
          metric={selectedMetric}
          score={metrics.radarData.find(m => m.subject === selectedMetric)?.A || 0}
          trendData={metrics.trends}
          onClose={() => setSelectedMetric(null)}
        />
      )}
    </section>
  );
};
