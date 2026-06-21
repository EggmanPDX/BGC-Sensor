import React, { useState } from 'react'
import type { ConnectorSummary } from '../../services/connectors/types'

const STATUS_STYLES: Record<string, string> = {
  simulated:    'bg-amber-900/40 text-amber-300 border border-amber-700',
  connected:    'bg-emerald-900/40 text-emerald-300 border border-emerald-700',
  disconnected: 'bg-slate-700 text-slate-400 border border-slate-600',
  error:        'bg-red-900/40 text-red-300 border border-red-700',
}

const PLATFORM_ICON: Record<string, string>  = { slack: '#', teams: 'T', google: 'G' }
const PLATFORM_COLOR: Record<string, string> = {
  slack:  'text-purple-400',
  teams:  'text-blue-400',
  google: 'text-green-400',
}

interface ConnectorCardProps {
  summary: ConnectorSummary
}

export const ConnectorCard: React.FC<ConnectorCardProps> = ({ summary }) => {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-4 space-y-3">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`font-bold text-base ${PLATFORM_COLOR[summary.platform]}`}>
            {PLATFORM_ICON[summary.platform]}
          </span>
          <span className="text-white font-medium text-sm">{summary.displayName}</span>
        </div>
        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${STATUS_STYLES[summary.status]}`}>
          {summary.status}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
        <div>
          <span className="block text-slate-500 text-[10px] uppercase tracking-wide mb-0.5">Messages</span>
          <span className="text-white font-medium">{summary.messageCount}</span>
        </div>
        <div>
          <span className="block text-slate-500 text-[10px] uppercase tracking-wide mb-0.5">Last sync</span>
          <span className="text-white font-medium">
            {new Date(summary.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>

      {/* Channels */}
      <div>
        <span className="block text-slate-500 text-[10px] uppercase tracking-wide mb-1">Monitoring</span>
        <div className="flex flex-wrap gap-1">
          {summary.channels.map(ch => (
            <span key={ch} className="bg-white/5 border border-white/10 px-2 py-0.5 rounded text-[10px] text-slate-300">
              {ch}
            </span>
          ))}
        </div>
      </div>

      {/* How to connect toggle */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="text-[11px] text-blue-400 hover:text-blue-300 transition-colors flex items-center gap-1"
      >
        <span>{expanded ? '▲' : '▼'}</span>
        How to connect
      </button>

      {expanded && (
        <div className="space-y-3 border-t border-white/10 pt-3 text-xs">
          <div>
            <span className="text-slate-500 block mb-1 text-[10px] uppercase tracking-wide">Auth flow</span>
            <span className="text-slate-300 font-mono uppercase text-[10px] tracking-wider">
              {summary.instructions.authFlow}
            </span>
          </div>

          <div>
            <span className="text-slate-500 block mb-1 text-[10px] uppercase tracking-wide">Required scopes</span>
            <ul className="space-y-0.5">
              {summary.instructions.requiredScopes.map(scope => (
                <li key={scope} className="text-slate-300 font-mono text-[10px] break-all">{scope}</li>
              ))}
            </ul>
          </div>

          <div>
            <span className="text-slate-500 block mb-1 text-[10px] uppercase tracking-wide">
              Env variable{summary.instructions.envVarNames.length > 1 ? 's' : ''}
            </span>
            {summary.instructions.envVarNames.map(v => (
              <span key={v} className="block text-amber-300 font-mono text-[10px]">{v}</span>
            ))}
          </div>

          {summary.instructions.itNotes && (
            <div className="bg-amber-900/20 border border-amber-800/40 rounded p-2 text-amber-200 text-[11px] leading-relaxed">
              ⚠ {summary.instructions.itNotes}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
