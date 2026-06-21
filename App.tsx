
import React, { useState, useEffect } from 'react';
import { generateDashboardData } from './services/analysisEngine';
import { generateSensorAlerts } from './services/geminiService';
import { AnalysisMetrics, SensorAlert } from './types';
import { DataVisualizer } from './components/DataVisualizer';
import { AlertCard } from './components/SentinelReportCard';
import { TeamPulse } from './components/TeamPulse';
import { IntegrationsPanel } from './components/IntegrationsPanel';

const App: React.FC = () => {
  const [metrics, setMetrics] = useState<AnalysisMetrics | null>(null);
  const [alerts, setAlerts] = useState<SensorAlert[]>([]);
  const [initializing, setInitializing] = useState(true);
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  // Simulate "Always On" monitoring
  useEffect(() => {
    const runSensorCycle = async () => {
      try {
        // 1. Load/Simulate Real-time Data Stream
        const { metrics: computedMetrics } = await generateDashboardData();
        setMetrics(computedMetrics);

        // 2. Generate AI Insights based on new signal
        const generatedAlerts = await generateSensorAlerts(computedMetrics);
        setAlerts(generatedAlerts);
      } catch (e) {
        console.error("Sensor cycle failed:", e);
      } finally {
        setInitializing(false);
      }
    };

    // Run immediately on mount
    runSensorCycle();

    // Set up the 1-minute heartbeat
    const heartbeat = setInterval(runSensorCycle, 60000);

    // Cleanup
    return () => clearInterval(heartbeat);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 h-16 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <img src="/stubb-logo.png" className="h-9 w-9 rounded-full" alt="Stubb" />
            <span className="font-bold text-lg text-slate-900 tracking-tight">Sensor</span>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full border border-slate-200">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">Live Monitoring</span>
             </div>
             <button
               onClick={() => setIsPanelOpen(true)}
               className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 hover:text-slate-900 text-xs font-medium transition-colors"
             >
               <span className="flex gap-0.5 items-center">
                 <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                 <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                 <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span>
               </span>
               Connections
             </button>
          </div>
      </header>

      <main className="flex-grow max-w-[1600px] mx-auto w-full p-6">
        
        {initializing && (
            <div className="h-[80vh] flex flex-col items-center justify-center">
                <div className="w-12 h-12 border-4 border-brand-blue/20 border-t-brand-navy rounded-full animate-spin mb-4"></div>
                <p className="text-slate-400 text-sm animate-pulse">Calibrating Team Sensors...</p>
            </div>
        )}

        {!initializing && metrics && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                {/* Left Column: Signal — natural height, fills row */}
                <div className="lg:col-span-3 h-full">
                    <DataVisualizer metrics={metrics} />
                </div>

                {/* Center Column: Team Pulse — natural height, fills row */}
                <div className="lg:col-span-5 h-full">
                    <TeamPulse members={metrics.members} />
                </div>

                {/* Right Column: absolute inner so content doesn't set row height */}
                <div className="lg:col-span-4 relative h-full">
                  <div className="absolute inset-0 flex flex-col">
                    <div className="bg-brand-navy text-white p-5 rounded-t-xl flex justify-between items-center shadow-lg shrink-0">
                        <div>
                            <h3 className="font-bold text-lg">Sensor Feed</h3>
                            <p className="text-xs text-brand-blue uppercase tracking-wider">AI Interventions</p>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-brand-navy/60 border border-brand-blue/30 flex items-center justify-center text-xs font-bold">
                            {alerts.length}
                        </div>
                    </div>

                    <div className="bg-slate-100 flex-1 min-h-0 p-4 rounded-b-xl border border-t-0 border-slate-200 overflow-y-auto">
                        {alerts.length === 0 ? (
                             <div className="text-center py-10 opacity-50">
                                <p className="text-sm text-slate-500">No critical anomalies detected.</p>
                             </div>
                        ) : (
                            alerts.map((alert, index) => (
                                <AlertCard key={index} alert={alert} />
                            ))
                        )}
                        
                        <div className="text-center mt-4">
                            <p className="text-xs text-slate-400 uppercase tracking-widest">End of Stream</p>
                        </div>
                    </div>
                  </div>
                </div>
            </div>
        )}
      </main>
      {isPanelOpen && <IntegrationsPanel onClose={() => setIsPanelOpen(false)} />}
    </div>
  );
};

export default App;
