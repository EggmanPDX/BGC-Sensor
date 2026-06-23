import React, { useState, useEffect } from 'react';
import { generateDashboardData } from './services/analysisEngine';
import { generateSensorAlerts } from './services/geminiService';
import { AnalysisMetrics, SensorAlert, TeamMember } from './types';
import { DataVisualizer } from './components/DataVisualizer';
import { TeamPulse } from './components/TeamPulse';
import { IntegrationsPanel } from './components/IntegrationsPanel';
import { HistoryView } from './components/HistoryView';
import { LibraryView } from './components/LibraryView';

type View = 'dashboard' | 'history' | 'library';

const NAV_ITEMS: { view: View; label: string; icon: string }[] = [
  { view: 'dashboard', label: 'Overview',      icon: 'dashboard' },
  { view: 'history',   label: 'Analytics',     icon: 'insights'  },
  { view: 'library',   label: 'Library',       icon: 'menu_book' },
];

const App: React.FC = () => {
  const [metrics, setMetrics]       = useState<AnalysisMetrics | null>(null);
  const [alerts, setAlerts]         = useState<SensorAlert[]>([]);
  const [initializing, setInit]     = useState(true);
  const [isPanelOpen, setPanel]     = useState(false);
  const [activeView, setView]       = useState<View>('dashboard');
  const [search, setSearch]         = useState('');
  const [customMembers, setCustom]  = useState<TeamMember[]>([]);
  const [removedIds, setRemoved]    = useState<Set<string>>(new Set());

  const handleAddMember = (m: TeamMember) => setCustom(prev => [...prev, m]);
  const handleRemoveMember = (id: string) => {
    setRemoved(prev => new Set([...prev, id]));
    setCustom(prev => prev.filter(m => m.id !== id));
  };

  useEffect(() => {
    const run = async () => {
      try {
        const { metrics: m } = await generateDashboardData();
        setMetrics(m);
        const a = await generateSensorAlerts(m);
        setAlerts(a);
      } catch (e) {
        console.error('Sensor cycle failed:', e);
      } finally {
        setInit(false);
      }
    };
    run();
    const hb = setInterval(run, 60000);
    return () => clearInterval(hb);
  }, []);

  return (
    <div className="h-screen overflow-hidden bg-surface-bright text-on-surface" style={{ fontFamily: "'Hanken Grotesk', sans-serif" }}>

      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <aside className="h-screen w-64 fixed left-0 top-0 bg-surface-container-low border-r border-outline-variant flex flex-col py-lg px-md z-50">
        <div className="mb-xl">
          <h1 className="text-headline-md font-bold text-primary">Sensor.OS</h1>
          <p className="text-label-caps text-on-surface-variant tracking-widest">TEAM HEALTH MONITOR</p>
        </div>

        <nav className="flex-grow space-y-1">
          {NAV_ITEMS.map(item => (
            <button
              key={item.view}
              onClick={() => setView(item.view)}
              className={`w-full flex items-center gap-md px-md py-sm transition-colors text-left ${
                activeView === item.view
                  ? 'text-primary font-bold border-r-2 border-primary bg-surface-container-highest'
                  : 'text-on-surface-variant hover:bg-surface-container-highest'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
              <span className="text-label-caps uppercase">{item.label}</span>
            </button>
          ))}

          <button
            onClick={() => setPanel(true)}
            className={`w-full flex items-center gap-md px-md py-sm transition-colors text-left ${
              isPanelOpen
                ? 'text-primary font-bold border-r-2 border-primary bg-surface-container-highest'
                : 'text-on-surface-variant hover:bg-surface-container-highest'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">settings</span>
            <span className="text-label-caps uppercase">Settings</span>
          </button>
        </nav>

      </aside>

      {/* ── Top App Bar ─────────────────────────────────────────── */}
      <header className="fixed top-0 right-0 w-[calc(100%-16rem)] h-16 bg-surface-bright border-b border-outline-variant flex justify-between items-center px-lg z-40">
        <div className="flex items-center gap-xl">
          <h2 className="text-headline-sm font-semibold text-on-surface whitespace-nowrap">Team Health Monitor</h2>
          <div className="relative w-80">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[18px]">search</span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-surface-container-low border-none rounded-full pl-10 pr-4 py-2 text-body-sm focus:ring-1 focus:ring-primary outline-none"
              placeholder="Search team members…"
              type="text"
            />
          </div>
        </div>

        <div className="flex items-center gap-lg">
          <button
            onClick={() => setView('dashboard')}
            title="Alerts"
            className="relative p-2 text-on-surface-variant hover:text-primary transition-transform active:scale-95"
          >
            <span className="material-symbols-outlined">notifications</span>
            {alerts.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-error text-on-error text-[9px] font-bold flex items-center justify-center">
                {alerts.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setView('library')}
            title="Resource Library"
            className="p-2 text-on-surface-variant hover:text-primary transition-transform active:scale-95"
          >
            <span className="material-symbols-outlined">help</span>
          </button>

          <div className="flex items-center gap-sm border-l border-outline-variant pl-lg">
            <div className="text-right">
              <p className="text-body-sm font-bold">Team Manager</p>
              <p className="text-label-caps text-on-surface-variant uppercase">Operations</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary-container text-white flex items-center justify-center text-xs font-bold shrink-0">
              TM
            </div>
          </div>
        </div>
      </header>

      {/* ── Main Canvas ─────────────────────────────────────────── */}
      <main className="ml-64 pt-16 h-screen overflow-y-auto bg-surface-bright p-lg custom-scroll">

        {initializing && (
          <div className="h-[80vh] flex flex-col items-center justify-center gap-md">
            <div className="w-10 h-10 border-4 border-surface-container-highest border-t-primary rounded-full animate-spin" />
            <p className="text-label-caps text-on-surface-variant animate-pulse">CALIBRATING TEAM SENSORS…</p>
          </div>
        )}

        {!initializing && metrics && (
          <>
            {activeView === 'dashboard' && (
              <div className="space-y-lg">
                <DataVisualizer metrics={metrics} />
                <TeamPulse
                  members={[...metrics.members.filter(m => !removedIds.has(m.id)), ...customMembers]}
                  alerts={alerts}
                  search={search}
                  onAddMember={handleAddMember}
                  onRemoveMember={handleRemoveMember}
                />
              </div>
            )}

            {activeView === 'history' && <HistoryView metrics={metrics} />}
            {activeView === 'library' && <LibraryView />}
          </>
        )}
      </main>

      {isPanelOpen && <IntegrationsPanel onClose={() => setPanel(false)} />}
    </div>
  );
};

export default App;
