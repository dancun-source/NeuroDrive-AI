import { useState, useEffect } from 'react';
import { Cpu, Check, X, Bell, BellOff, AlertTriangle, AlertCircle, Info } from 'lucide-react';
import { mqttService, AlertRule } from '../services/MQTTService';

export function AlertRulesEngine() {
  const [rules, setRules] = useState<AlertRule[]>([]);
  const [selectedRule, setSelectedRule] = useState<AlertRule | null>(null);

  useEffect(() => {
    setRules(mqttService.getAlertRules());
  }, []);

  const toggleRule = (ruleId: string) => {
    const rule = rules.find(r => r.id === ruleId);
    if (rule) {
      mqttService.updateAlertRule(ruleId, { enabled: !rule.enabled });
      setRules(mqttService.getAlertRules());
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-4 h-4 text-red-400" />;
      case 'warning': return <AlertCircle className="w-4 h-4 text-yellow-400" />;
      default: return <Info className="w-4 h-4 text-blue-400" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'border-red-500/50 bg-red-500/10';
      case 'warning': return 'border-yellow-500/50 bg-yellow-500/10';
      default: return 'border-blue-500/50 bg-blue-500/10';
    }
  };

  const getConditionLabel = (condition: string) => {
    const labels: Record<string, string> = {
      fuel_low: 'Fuel Level <',
      speed_high: 'Speed >',
      temp_high: 'Temperature >',
      tire_low: 'Tire Pressure <',
      battery_low: 'Battery Voltage <',
      custom: 'Custom',
    };
    return labels[condition] || condition;
  };

  const getConditionUnit = (condition: string) => {
    const units: Record<string, string> = {
      fuel_low: '%',
      speed_high: ' km/h',
      temp_high: '°C',
      tire_low: ' PSI',
      battery_low: 'V',
      custom: '',
    };
    return units[condition] || '';
  };

  return (
    <div className="glass-card p-3">
      <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2 mb-3">
        <Cpu className="w-4 h-4 text-purple-400" />
        ALERT RULES ENGINE
        <span className="ml-auto text-[10px] bg-purple-500/30 px-2 py-0.5 rounded">
          {rules.filter(r => r.enabled).length} active
        </span>
      </h3>

      <div className="space-y-2 max-h-64 overflow-y-auto">
        {rules.map(rule => (
          <div
            key={rule.id}
            className={`p-2 rounded-lg border ${getSeverityColor(rule.severity)} ${
              selectedRule?.id === rule.id ? 'ring-1 ring-purple-500/50' : ''
            }`}
            onClick={() => setSelectedRule(rule)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getSeverityIcon(rule.severity)}
                <div>
                  <div className="text-xs font-medium text-white">{rule.name}</div>
                  <div className="text-[10px] text-gray-500">
                    {getConditionLabel(rule.condition)} {rule.threshold}{getConditionUnit(rule.condition)}
                  </div>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleRule(rule.id);
                }}
                className={`p-1.5 rounded-lg transition-all ${
                  rule.enabled
                    ? 'bg-green-500/30 text-green-400 hover:bg-green-500/50'
                    : 'bg-gray-500/20 text-gray-500 hover:bg-gray-500/30'
                }`}
              >
                {rule.enabled ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
              </button>
            </div>
            
            <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-500">
              <span className={`px-1.5 py-0.5 rounded ${
                rule.severity === 'critical' ? 'bg-red-500/20 text-red-400' :
                rule.severity === 'warning' ? 'bg-yellow-500/20 text-yellow-400' :
                'bg-blue-500/20 text-blue-400'
              }`}>
                {rule.severity}
              </span>
              <span className="flex items-center gap-1">
                {rule.notify ? <Bell className="w-3 h-3" /> : <BellOff className="w-3 h-3" />}
                {rule.notify ? 'Notifying' : 'Silent'}
              </span>
            </div>
          </div>
        ))}
      </div>

      {selectedRule && (
        <div className="mt-3 pt-3 border-t border-white/10">
          <div className="text-[10px] text-gray-500 mb-2">Selected Rule Details</div>
          <div className="bg-black/20 rounded-lg p-2 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-500">Rule ID:</span>
              <span className="font-mono text-gray-400">{selectedRule.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Condition:</span>
              <span className="text-white">{getConditionLabel(selectedRule.condition)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Threshold:</span>
              <span className="font-mono text-cyan-400">{selectedRule.threshold}{getConditionUnit(selectedRule.condition)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
