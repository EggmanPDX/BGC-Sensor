import React, { useState } from 'react';
import { SensorAlert, PatternType } from '../types';
import { aggregator } from '../services/connectors/SourceAggregator';
import { PLATFORM_BADGE } from '../utils/platformBadges';

const CONNECTOR_SUMMARIES = aggregator.getConnectorSummaries();

interface AlertCardProps {
  alert: SensorAlert;
}

const PATTERN_ICON: Record<string, string> = {
  [PatternType.MIDNIGHT_OIL]:  'bedtime',
  [PatternType.RADIO_SILENCE]: 'person_off',
  [PatternType.HELP_DESK]:     'priority_high',
  [PatternType.HEALTHY_FLOW]:  'check_circle',
  [PatternType.UNKNOWN]:       'help',
};

export const AlertCard: React.FC<AlertCardProps> = ({ alert }) => {
  const isCritical = alert.severity === 'Critical';
  const isWarning  = alert.severity === 'Warning';

  const [isOpen, setOpen]       = useState(isCritical); // critical alerts open by default
  const [script, setScript]     = useState(alert.recommendation.script);
  const [isEditing, setEditing] = useState(false);
  const [slackState, setSlack]  = useState<'idle' | 'sent'>('idle');

  const handleSlack = async () => {
    await navigator.clipboard.writeText(script).catch(() => {});
    setSlack('sent');
    window.open('slack://', '_blank');
    setTimeout(() => setSlack('idle'), 3000);
  };

  const iconBg    = isCritical ? 'bg-error-container text-on-error-container' : isWarning ? 'bg-secondary-container text-on-secondary-container' : 'bg-surface-container-high text-on-surface-variant';
  const patternIcon = PATTERN_ICON[alert.pattern] ?? 'notifications';

  return (
    <div className={`rounded-xl border-2 overflow-hidden transition-all ${
      isCritical
        ? 'border-error'
        : isWarning
          ? 'border-secondary'
          : 'border-outline-variant'
    }`}>

      {/* Card Header — always visible, click to expand/collapse */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full p-md flex items-start gap-md bg-surface-container-lowest text-left hover:bg-surface-container-low transition-colors"
      >
        <div className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center ${iconBg}`}>
          <span className="material-symbols-outlined text-[20px]">{patternIcon}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-sm">
            <h4 className="text-body-sm font-bold text-on-surface leading-tight">{alert.title}</h4>
            <div className="flex items-center gap-xs shrink-0">
              <span className={`text-label-caps font-bold px-sm py-xs rounded uppercase ${
                isCritical
                  ? 'bg-error-container text-on-error-container'
                  : isWarning
                    ? 'bg-secondary-container text-on-secondary-container'
                    : 'bg-surface-container-high text-on-surface-variant'
              }`}>
                {alert.severity}
              </span>
              <span className={`material-symbols-outlined text-[16px] text-on-surface-variant transition-transform ${isOpen ? 'rotate-180' : ''}`}>
                expand_more
              </span>
            </div>
          </div>
          <p className="text-label-caps text-on-surface-variant uppercase mt-xs">{alert.pattern}</p>
        </div>
      </button>

      {/* Collapsible body */}
      {isOpen && <>
      {/* Diagnostic */}
      <div className="px-md pb-md bg-surface-container-lowest">
        <p className="text-body-sm text-on-surface-variant italic leading-relaxed">
          {alert.description}
        </p>
      </div>

      {/* Proposed Plan */}
      <div className="bg-surface-container-low border-t border-outline-variant p-md space-y-md">
        <div>
          <p className="text-label-caps text-on-surface-variant uppercase mb-xs">Proposed Plan</p>
          <p className="text-body-sm font-bold text-on-surface">{alert.recommendation.strategy}</p>
        </div>

        {/* Editable script */}
        {isEditing ? (
          <div>
            <textarea
              autoFocus
              value={script}
              onChange={e => setScript(e.target.value)}
              className="w-full text-body-sm text-on-surface bg-surface-container-lowest border border-secondary rounded-lg p-md resize-none focus:outline-none focus:ring-1 focus:ring-secondary leading-relaxed"
              rows={4}
            />
            <div className="flex gap-sm mt-sm">
              <button
                onClick={() => setEditing(false)}
                className="text-label-caps font-bold px-md py-xs bg-primary text-on-primary rounded hover:opacity-80 transition-opacity"
              >
                Save
              </button>
              <button
                onClick={() => { setScript(alert.recommendation.script); setEditing(false); }}
                className="text-label-caps font-bold px-md py-xs border border-outline-variant text-on-surface-variant rounded hover:bg-surface-container-high transition-colors"
              >
                Reset
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setEditing(true)}
            title="Click to edit script"
            className="w-full text-left bg-surface-container-lowest border border-outline-variant rounded-lg p-md group hover:border-secondary transition-colors cursor-text"
          >
            <p className="text-body-sm text-on-surface italic leading-relaxed">"{script}"</p>
            <span className="text-label-caps text-on-surface-variant/60 group-hover:text-secondary transition-colors mt-xs block">
              CLICK TO EDIT
            </span>
          </button>
        )}

        {/* Guardrail */}
        <div className="flex items-start gap-xs">
          <span className="material-symbols-outlined text-[14px] text-error shrink-0 mt-0.5">warning</span>
          <p className="text-label-caps text-on-surface-variant">
            <span className="text-error font-bold">AVOID: </span>
            {alert.guardrails.doNotSay}
          </p>
        </div>

        {/* Citation */}
        {alert.recommendation.sourceTitle && alert.recommendation.sourceUrl && (
          <div className="flex items-center gap-xs pt-xs border-t border-outline-variant">
            <span className="material-symbols-outlined text-[14px] text-on-surface-variant shrink-0">menu_book</span>
            <a
              href={alert.recommendation.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-label-caps text-secondary hover:text-on-surface underline underline-offset-2 transition-colors"
            >
              {alert.recommendation.sourceTitle}
            </a>
          </div>
        )}

        {/* Signal sources */}
        <div className="flex items-center gap-sm pt-xs border-t border-outline-variant">
          <span className="text-label-caps text-on-surface-variant shrink-0">SIGNALS</span>
          <div className="flex gap-xs flex-wrap">
            {CONNECTOR_SUMMARIES.map(s => (
              <span
                key={s.platform}
                className={`px-sm py-xs rounded text-label-caps font-bold border ${PLATFORM_BADGE[s.platform].className}`}
              >
                {PLATFORM_BADGE[s.platform].label}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Action row */}
      <div className="flex gap-sm px-md py-md bg-surface-container-lowest border-t border-outline-variant">
        <button
          onClick={handleSlack}
          disabled={slackState === 'sent'}
          className={`flex-1 flex items-center justify-center gap-xs py-sm rounded-lg text-label-caps font-bold uppercase transition-all active:scale-95 ${
            slackState === 'sent'
              ? 'bg-surface-container-high text-secondary cursor-default'
              : 'bg-secondary text-on-secondary hover:opacity-90'
          }`}
        >
          {slackState === 'sent' ? (
            <>
              <span className="material-symbols-outlined text-[14px]">check</span>
              Copied — Paste in Slack
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[14px]">send</span>
              Execute via Slack
            </>
          )}
        </button>
        <button
          onClick={() => setEditing(true)}
          className="px-md py-sm rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high text-label-caps font-bold uppercase transition-colors"
        >
          Modify
        </button>
      </div>
      </>}

    </div>
  );
};
