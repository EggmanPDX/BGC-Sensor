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
        className="fixed inset-0 bg-on-surface/30 z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Data Sources"
        className="fixed right-0 top-0 h-full w-96 bg-surface-container-lowest border-l border-outline-variant z-50 flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-lg py-md border-b border-outline-variant">
          <div>
            <p className="text-label-caps text-on-surface-variant uppercase">Integrations</p>
            <h2 className="text-headline-sm font-bold text-on-surface">Data Sources</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high transition-colors"
            aria-label="Close panel"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Connector cards */}
        <div className="flex-1 overflow-y-auto px-lg py-md space-y-md custom-scroll">
          {summaries.map(summary => (
            <ConnectorCard key={summary.platform} summary={summary} />
          ))}
        </div>

        {/* Footer */}
        <div className="px-lg py-md border-t border-outline-variant bg-surface-container-low">
          <div className="flex items-start gap-xs">
            <span className="material-symbols-outlined text-[14px] text-secondary shrink-0 mt-0.5">info</span>
            <p className="text-label-caps text-on-surface-variant leading-relaxed">
              All sources are in <span className="text-secondary font-bold">Simulated</span> mode.
              Expand a source to see OAuth setup instructions.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
