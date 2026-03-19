import { useState, useEffect } from 'react';
import { Bell, Check, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import { mqttService } from '../services/MQTTService';

export function AlertNotifications() {
  const [alerts, setAlerts] = useState<typeof mqttService.getAlerts extends () => infer T ? T : never>([]);
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');

  useEffect(() => {
    const updateAlerts = () => {
      setAlerts(mqttService.getAlerts(true).slice(0, 20));
    };
    
    updateAlerts();
    const interval = setInterval(updateAlerts, 2000);
    return () => clearInterval(interval);
  }, []);

  const acknowledgeAlert = (alertId: string) => {
    mqttService.acknowledgeAlert(alertId);
    setAlerts(prev => prev.filter(a => a.id !== alertId));
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-4 h-4 text-red-400" />;
      case 'warning': return <AlertCircle className="w-4 h-4 text-yellow-400" />;
      default: return <Info className="w-4 h-4 text-blue-400" />;
    }
  };

  const getSeverityBg = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-500/10 border-red-500/30';
      case 'warning': return 'bg-yellow-500/10 border-yellow-500/30';
      default: return 'bg-blue-500/10 border-blue-500/30';
    }
  };

  const filteredAlerts = alerts.filter(a => {
    if (filter === 'all') return true;
    return a.severity === filter;
  });

  const unacknowledgedCount = alerts.length;

  return (
    <div className="glass-card p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2">
          <Bell className={`w-4 h-4 ${unacknowledgedCount > 0 ? 'text-red-400' : 'text-gray-500'}`} />
          ALERT NOTIFICATIONS
        </h3>
        {unacknowledgedCount > 0 && (
          <span className="px-2 py-0.5 bg-red-500/30 text-red-400 rounded-full text-[10px] font-bold animate-pulse">
            {unacknowledgedCount} NEW
          </span>
        )}
      </div>

      <div className="flex gap-1 mb-3">
        {(['all', 'critical', 'warning', 'info'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-1 px-2 py-1 rounded text-[10px] capitalize transition-all ${
              filter === f
                ? f === 'critical' ? 'bg-red-500/30 text-red-400' :
                  f === 'warning' ? 'bg-yellow-500/30 text-yellow-400' :
                  'bg-cyan-500/30 text-cyan-400'
                : 'bg-white/5 text-gray-500 hover:bg-white/10'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-2 max-h-64 overflow-y-auto">
        {filteredAlerts.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <div className="text-sm">No alerts</div>
            <div className="text-[10px]">All systems operating normally</div>
          </div>
        ) : (
          filteredAlerts.map(alert => (
            <div
              key={alert.id}
              className={`p-2 rounded-lg border ${getSeverityBg(alert.severity)}`}
            >
              <div className="flex items-start gap-2">
                {getSeverityIcon(alert.severity)}
                <div className="flex-1">
                  <div className="text-xs font-medium text-white">{alert.message}</div>
                  <div className="text-[10px] text-gray-500 mt-1">
                    {alert.vehicleId} • {new Date(alert.timestamp).toLocaleTimeString()}
                  </div>
                </div>
                <button
                  onClick={() => acknowledgeAlert(alert.id)}
                  className="p-1 hover:bg-white/10 rounded text-gray-500 hover:text-green-400"
                >
                  <Check className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {alerts.length > 0 && (
        <button
          onClick={() => {
            alerts.forEach(a => mqttService.acknowledgeAlert(a.id));
            setAlerts([]);
          }}
          className="w-full mt-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs text-gray-400 transition-colors"
        >
          Acknowledge All
        </button>
      )}
    </div>
  );
}
