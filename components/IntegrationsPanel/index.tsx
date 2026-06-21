import { aggregator } from '../../services/connectors/SourceAggregator'
import { ConnectorCard } from './ConnectorCard'

interface IntegrationsPanelProps {
  onClose: () => void
}

export function IntegrationsPanel({ onClose }: IntegrationsPanelProps) {
  const summaries = aggregator.getConnectorSummaries()

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Data Sources"
        className="fixed right-0 top-0 h-full w-96 bg-[#0a0f1e] border-l border-white/10 z-50 flex flex-col shadow-2xl"
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div>
            <h2 className="text-white font-semibold text-sm">Data Sources</h2>
            <p className="text-slate-500 text-xs mt-0.5">Platform integration status</p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors text-lg leading-none"
            aria-label="Close panel"
          >
            ✕
          </button>
        </div>

        {/* Connector cards */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {summaries.map(summary => (
            <ConnectorCard key={summary.platform} summary={summary} />
          ))}
        </div>

        {/* Footer note */}
        <div className="px-5 py-4 border-t border-white/10">
          <p className="text-slate-600 text-[11px] leading-relaxed">
            All sources are currently in{' '}
            <span className="text-amber-400">Simulated</span> mode.
            Expand a source above for OAuth setup instructions to connect a live environment.
          </p>
        </div>
      </div>
    </>
  )
}
