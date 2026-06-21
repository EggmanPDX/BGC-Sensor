
import React from 'react';
import { SensorAlert } from '../types';
import { aggregator } from '../services/connectors/SourceAggregator';

interface AlertCardProps {
  alert: SensorAlert;
}

export const AlertCard: React.FC<AlertCardProps> = ({ alert }) => {
  const isCritical = alert.severity === 'Critical';

  return (
    <div className={`rounded-xl border p-5 mb-4 transition-all duration-500 animate-in slide-in-from-right-4 ${
        isCritical ? 'bg-white border-red-100 shadow-sm' : 'bg-white border-slate-200 shadow-sm'
    }`}>
      
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
            {isCritical ? (
                <div className="w-6 h-6 rounded-full shrink-0 bg-brand-orange/10 flex items-center justify-center">
                    <div className="w-2 h-2 bg-brand-orange rounded-full animate-pulse"></div>
                </div>
            ) : (
                <div className="w-6 h-6 rounded-full shrink-0 bg-brand-gold/10 flex items-center justify-center">
                    <div className="w-2 h-2 bg-brand-gold rounded-full animate-pulse"></div>
                </div>
            )}
            <div>
                <h4 className="text-sm font-bold text-slate-900">{alert.title}</h4>
                <p className="text-xs text-slate-500 uppercase tracking-wider">{alert.pattern}</p>
            </div>
        </div>
        <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase ${
            isCritical ? 'bg-brand-orange/10 text-brand-orange' : 'bg-brand-gold/10 text-brand-gold'
        }`}>
            {alert.severity}
        </span>
      </div>

      {/* Diagnostic */}
      <p className="text-xs text-slate-600 mb-4 leading-relaxed border-l-2 border-slate-200 pl-3">
        {alert.description}
      </p>

      {/* Intervention */}
      <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
        <div className="flex items-center gap-2 mb-2">
            <svg className="w-3 h-3 text-brand-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            <span className="text-xs font-semibold text-brand-navy uppercase">Intervention: {alert.recommendation.strategy}</span>
        </div>
        
        <div className="bg-white border border-brand-blue/20 rounded p-3 mb-2">
            <p className="text-sm text-slate-800 font-medium font-sans">"{alert.recommendation.script}"</p>
        </div>
        
        <div className="flex items-start gap-1.5 mt-2 text-xs text-brand-orange">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            <span className="uppercase font-bold">Avoid:</span> {alert.guardrails.doNotSay}
        </div>

        {/* Signal source footer */}
        <div className="mt-3 pt-3 border-t border-white/5 flex items-center gap-2">
          <span className="text-slate-600 text-[10px] uppercase tracking-wide">Signal sources</span>
          <div className="flex gap-1">
            {aggregator.getConnectorSummaries().map(s => {
              const COLORS: Record<string, string> = {
                slack:  'bg-purple-900/40 text-purple-300 border-purple-700',
                teams:  'bg-blue-900/40 text-blue-300 border-blue-700',
                google: 'bg-green-900/40 text-green-300 border-green-700',
              }
              const ICONS: Record<string, string> = { slack: '#', teams: 'T', google: 'G' }
              return (
                <span
                  key={s.platform}
                  title={s.displayName}
                  className={`inline-flex items-center justify-center w-4 h-4 rounded text-[9px] font-bold border ${COLORS[s.platform]}`}
                >
                  {ICONS[s.platform]}
                </span>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
