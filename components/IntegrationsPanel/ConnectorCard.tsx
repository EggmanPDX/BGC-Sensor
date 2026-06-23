import React, { useState } from 'react'
import type { ConnectorSummary } from '../../services/connectors/types'
import { PLATFORM_BADGE } from '../../utils/platformBadges'

const STATUS_STYLES: Record<string, string> = {
  simulated:    'bg-secondary-container text-on-secondary-container',
  connected:    'bg-surface-container-high text-secondary',
  disconnected: 'bg-surface-container-high text-on-surface-variant',
  error:        'bg-error-container text-on-error-container',
}

interface ConnectorCardProps {
  summary: ConnectorSummary
}

export const ConnectorCard: React.FC<ConnectorCardProps> = ({ summary }) => {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="rounded-xl border border-outline-variant bg-surface-container-low overflow-hidden">
      {/* Header row */}
      <div className="flex items-center justify-between px-md py-md">
        <div className="flex items-center gap-sm">
          <span className="material-symbols-outlined text-[20px] text-secondary">
            {summary.platform === 'slack'  ? 'chat'          :
             summary.platform === 'teams'  ? 'groups'        :
             summary.platform === 'google' ? 'calendar_month': 'device_hub'}
          </span>
          <div>
            <p className="text-body-sm font-bold text-on-surface">{summary.displayName}</p>
            <span className={`text-label-caps font-bold px-sm py-xs rounded uppercase ${STATUS_STYLES[summary.status]}`}>
              {summary.status}
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-label-caps text-on-surface-variant uppercase">Messages</p>
          <p className="text-headline-sm font-bold text-on-surface">{summary.messageCount}</p>
        </div>
      </div>

      {/* Stats row */}
      <div className="px-md pb-md flex gap-lg">
        <div>
          <p className="text-label-caps text-on-surface-variant uppercase mb-xs">Last sync</p>
          <p className="text-body-sm text-on-surface">
            {new Date(summary.lastSync).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
        <div>
          <p className="text-label-caps text-on-surface-variant uppercase mb-xs">Monitoring</p>
          <div className="flex flex-wrap gap-xs">
            {summary.channels.map(ch => (
              <span key={ch} className={`px-sm py-xs rounded text-label-caps font-bold border ${PLATFORM_BADGE[summary.platform].className}`}>
                {ch}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* How to connect toggle */}
      <button
        onClick={() => setExpanded(e => !e)}
        className="w-full flex items-center justify-between px-md py-sm bg-surface-container-lowest border-t border-outline-variant text-label-caps text-secondary font-bold uppercase hover:bg-surface-container-low transition-colors"
      >
        <span>How to connect</span>
        <span className={`material-symbols-outlined text-[16px] transition-transform ${expanded ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </button>

      {expanded && (
        <div className="px-md py-md space-y-md border-t border-outline-variant bg-surface-container-lowest">
          <div>
            <p className="text-label-caps text-on-surface-variant uppercase mb-xs">Auth flow</p>
            <p className="text-body-sm font-bold text-on-surface uppercase tracking-wide">
              {summary.instructions.authFlow}
            </p>
          </div>

          <div>
            <p className="text-label-caps text-on-surface-variant uppercase mb-xs">Required scopes</p>
            <ul className="space-y-xs">
              {summary.instructions.requiredScopes.map(scope => (
                <li key={scope} className="text-body-sm text-on-surface font-data-mono break-all">{scope}</li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-label-caps text-on-surface-variant uppercase mb-xs">
              Env variable{summary.instructions.envVarNames.length > 1 ? 's' : ''}
            </p>
            {summary.instructions.envVarNames.map(v => (
              <span key={v} className="block text-secondary font-data-mono text-body-sm">{v}</span>
            ))}
          </div>

          {summary.instructions.itNotes && (
            <div className="bg-error-container/30 border border-error/20 rounded-lg p-md flex items-start gap-xs">
              <span className="material-symbols-outlined text-[14px] text-error shrink-0 mt-0.5">warning</span>
              <p className="text-body-sm text-on-error-container leading-relaxed">
                {summary.instructions.itNotes}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
