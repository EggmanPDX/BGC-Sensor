
import React, { useState, useEffect } from 'react';
import { generateDashboardData, analyzeLogs } from './services/analysisEngine';
import { generateSensorAlerts } from './services/geminiService';
import { AnalysisMetrics, SensorAlert, Theme } from './types';
import { DataVisualizer } from './components/DataVisualizer';
import { AlertCard } from './components/SentinelReportCard';
import { TeamPulse } from './components/TeamPulse';

const App: React.FC = () => {
  const [metrics, setMetrics] = useState<AnalysisMetrics | null>(null);
  const [themes, setThemes] = useState<Theme[]>([]);
  const [alerts, setAlerts] = useState<SensorAlert[]>([]);
  const [initializing, setInitializing] = useState(true);

  // Simulate "Always On" monitoring
  useEffect(() => {
    const runSensorCycle = async () => {
      try {
        // 1. Load/Simulate Real-time Data Stream
        const { logs, themes: detectedThemes } = generateDashboardData();
        const computedMetrics = analyzeLogs(logs);
        
        setMetrics(computedMetrics);
        setThemes(detectedThemes);

        // 2. Generate AI Insights based on new signal
        const generatedAlerts = await generateSensorAlerts(computedMetrics, detectedThemes);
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
            <div className="bg-indigo-600 text-white p-1.5 rounded-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <span className="font-bold text-lg text-slate-900 tracking-tight">Sensor</span>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full border border-slate-200">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">Live Monitoring</span>
             </div>
          </div>
      </header>

      <main className="flex-grow max-w-[1600px] mx-auto w-full p-6">
        
        {initializing && (
            <div className="h-[80vh] flex flex-col items-center justify-center">
                <div className="w-12 h-12 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-4"></div>
                <p className="text-slate-400 text-sm animate-pulse">Calibrating Team Sensors...</p>
            </div>
        )}

        {!initializing && metrics && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
                
                {/* Left Column: Signal & Themes (3 cols) */}
                <div className="lg:col-span-3 space-y-6 flex flex-col">
                    <div className="flex-none">
                        <DataVisualizer metrics={metrics} />
                    </div>
                    
                    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex-grow flex flex-col">
                         <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-slate-800">Themes</h3>
                            <span className="text-xs text-slate-400">Last 7 Days</span>
                        </div>
                        <div className="space-y-3 overflow-y-auto max-h-[400px]">
                            {themes.map((theme) => (
                                <div key={theme.id} className="p-3 rounded-lg border border-slate-100 bg-slate-50 text-sm">
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="font-bold text-slate-700 truncate max-w-[150px]">{theme.topic}</span>
                                        <span className={`text-[9px] px-1.5 py-0.5 rounded uppercase ${
                                             theme.sentiment === 'Negative' || theme.sentiment === 'Friction' ? 'bg-red-100 text-red-600' : 
                                             theme.sentiment === 'Positive' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-600'
                                        }`}>{theme.sentiment}</span>
                                    </div>
                                    <div className="flex flex-wrap gap-1 mt-2">
                                        {theme.keywords.slice(0, 3).map((k, i) => (
                                            <span key={i} className="text-[9px] text-slate-500 bg-white border border-slate-200 px-1.5 py-0.5 rounded">#{k}</span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Center Column: Team Pulse (Member Breakdown) (5 cols) */}
                <div className="lg:col-span-5 h-full">
                    <TeamPulse members={metrics.members} />
                </div>

                {/* Right Column: Interventions (4 cols) */}
                <div className="lg:col-span-4 flex flex-col h-full">
                    <div className="bg-indigo-900 text-white p-5 rounded-t-xl flex justify-between items-center shadow-lg">
                        <div>
                            <h3 className="font-bold text-lg">Sensor Feed</h3>
                            <p className="text-xs text-indigo-300 uppercase tracking-wider">AI Interventions</p>
                        </div>
                        <div className="w-8 h-8 rounded-full bg-indigo-800 flex items-center justify-center text-xs font-bold">
                            {alerts.length}
                        </div>
                    </div>
                    
                    <div className="bg-slate-100 flex-grow p-4 rounded-b-xl border border-t-0 border-slate-200 overflow-y-auto max-h-[calc(100vh-200px)]">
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
                            <p className="text-[10px] text-slate-400 uppercase tracking-widest">End of Stream</p>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </main>
    </div>
  );
};

export default App;
