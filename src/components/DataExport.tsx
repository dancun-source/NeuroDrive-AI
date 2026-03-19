import { useState, useMemo } from 'react';
import { Download, FileJson, FileSpreadsheet, FileText, X, CheckCircle, Loader2 } from 'lucide-react';
import { simulationEngine } from '../engine/SimulationEngine';

interface ExportData {
  vehicles: any[];
  hazards: any[];
  stats: any;
  timestamp: string;
}

export function DataExport() {
  const [showPanel, setShowPanel] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  const exportData = useMemo((): ExportData => {
    const state = simulationEngine.getState();
    return {
      vehicles: state.vehicles.map(v => ({
        id: v.id,
        name: v.name,
        type: v.type,
        x: v.location.x,
        y: v.location.y,
        speed: Math.round(v.speed),
        fuelLevel: Math.round(v.fuelLevel),
        status: v.status,
        lane: v.lane,
        destination: v.destination,
        urgency: v.urgency
      })),
      hazards: state.hazards.map(h => ({
        id: h.id,
        type: h.type,
        severity: h.severity,
        segmentId: h.segmentId,
        timestamp: h.timestamp,
        resolved: h.resolved
      })),
      stats: state.stats,
      timestamp: new Date().toISOString()
    };
  }, []);

  const downloadJSON = () => {
    setExporting(true);
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vehicle-simulation-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExporting(false);
    setExportSuccess('JSON exported successfully!');
    setTimeout(() => setExportSuccess(null), 3000);
  };

  const downloadCSV = () => {
    setExporting(true);
    const vehicles = exportData.vehicles;
    const headers = ['ID', 'Name', 'Type', 'X', 'Y', 'Speed', 'Fuel', 'Status', 'Lane', 'Urgency'];
    const rows = vehicles.map(v => 
      [v.id, v.name, v.type, v.x, v.y, v.speed, v.fuelLevel, v.status, v.lane, v.urgency].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vehicle-simulation-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setExporting(false);
    setExportSuccess('CSV exported successfully!');
    setTimeout(() => setExportSuccess(null), 3000);
  };

  const generateReport = () => {
    setExporting(true);
    const state = simulationEngine.getState();
    const report = `
VEHICLE SIMULATION REPORT
Generated: ${new Date().toLocaleString()}
Total Vehicles: ${state.vehicles.length}
Active Hazards: ${state.hazards.filter(h => !h.resolved).length}

=== VEHICLE SUMMARY ===
${state.vehicles.slice(0, 10).map(v => 
  `- ${v.name}: Speed ${v.speed} km/h, Fuel ${v.fuelLevel}%, Status: ${v.status}`
).join('\n')}
${state.vehicles.length > 10 ? `\n... and ${state.vehicles.length - 10} more vehicles` : ''}

=== ACTIVE HAZARDS ===
${state.hazards.filter(h => !h.resolved).map(h => 
  `- ${h.type} on segment ${h.segmentId} - Severity: ${h.severity}`
).join('\n') || 'No active hazards'}

=== FLEET STATISTICS ===
Total Negotiations: ${state.stats.totalNegotiations}
Accidents Prevented: ${state.stats.accidentsPrevented}
Fuel Saved: ${state.stats.fuelSavedPercentage}%
Fleet Efficiency: ${state.stats.fleetEfficiencyScore}%
Learning Iterations: ${state.stats.learningIterations}
    `.trim();
    
    const blob = new Blob([report], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `simulation-report-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setExporting(false);
    setExportSuccess('Report generated successfully!');
    setTimeout(() => setExportSuccess(null), 3000);
  };

  if (!showPanel) {
    return (
      <button
        onClick={() => setShowPanel(true)}
        className="fixed bottom-4 right-4 z-50 p-3 rounded-full bg-purple-500/80 hover:bg-purple-500 text-white shadow-lg transition-all"
        title="Export Data"
      >
        <Download className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="glass-card w-96 p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-orbitron text-sm font-semibold text-purple-400 flex items-center gap-2">
            <Download className="w-4 h-4" />
            DATA EXPORT
          </h3>
          <button onClick={() => setShowPanel(false)} className="text-gray-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {exportSuccess && (
          <div className="mb-3 p-2 bg-green-500/20 border border-green-500/50 rounded-lg flex items-center gap-2 text-green-400 text-xs">
            <CheckCircle className="w-4 h-4" />
            {exportSuccess}
          </div>
        )}

        <div className="space-y-2">
          <div className="bg-black/20 rounded-lg p-3">
            <div className="text-[10px] text-gray-500 mb-2">EXPORT OPTIONS</div>
            <div className="space-y-2">
              <button
                onClick={downloadJSON}
                disabled={exporting}
                className="w-full p-2 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 border border-blue-500/50 flex items-center gap-2 text-blue-400 text-xs transition-all disabled:opacity-50"
              >
                {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileJson className="w-4 h-4" />}
                Export as JSON
                <span className="ml-auto text-gray-500">Full data</span>
              </button>
              
              <button
                onClick={downloadCSV}
                disabled={exporting}
                className="w-full p-2 rounded-lg bg-green-500/20 hover:bg-green-500/30 border border-green-500/50 flex items-center gap-2 text-green-400 text-xs transition-all disabled:opacity-50"
              >
                {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4" />}
                Export as CSV
                <span className="ml-auto text-gray-500">Spreadsheet</span>
              </button>
              
              <button
                onClick={generateReport}
                disabled={exporting}
                className="w-full p-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/50 flex items-center gap-2 text-purple-400 text-xs transition-all disabled:opacity-50"
              >
                {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                Generate Report
                <span className="ml-auto text-gray-500">Text file</span>
              </button>
            </div>
          </div>

          <div className="bg-black/20 rounded-lg p-2">
            <div className="text-[10px] text-gray-500 mb-1">EXPORT PREVIEW</div>
            <div className="text-[10px] space-y-1 text-gray-400">
              <div>• {exportData.vehicles.length} vehicles</div>
              <div>• {exportData.hazards.length} hazards</div>
              <div>• Fleet stats included</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
