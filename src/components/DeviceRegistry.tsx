import { useState, useEffect } from 'react';
import { Monitor, Wifi, WifiOff, Clock, Server, Smartphone, Radio } from 'lucide-react';
import { mqttService, DeviceInfo } from '../services/MQTTService';

export function DeviceRegistry() {
  const [devices, setDevices] = useState<DeviceInfo[]>([]);
  const [filter, setFilter] = useState<'all' | 'online' | 'offline'>('all');
  const [selectedDevice, setSelectedDevice] = useState<DeviceInfo | null>(null);
  const [stats, setStats] = useState({ totalDevices: 0, onlineDevices: 0, offlineDevices: 0 });

  useEffect(() => {
    const updateDevices = () => {
      setDevices(mqttService.getDevices());
      setStats(mqttService.getStats());
    };
    
    updateDevices();
    const interval = setInterval(updateDevices, 2000);
    return () => clearInterval(interval);
  }, []);

  const filteredDevices = devices.filter(d => {
    if (filter === 'online') return d.status === 'online';
    if (filter === 'offline') return d.status === 'offline';
    return true;
  });

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'vehicle': return <Car className="w-4 h-4" />;
      case 'sensor': return <Radio className="w-4 h-4" />;
      case 'gateway': return <Server className="w-4 h-4" />;
      default: return <Smartphone className="w-4 h-4" />;
    }
  };

  const formatLastSeen = (timestamp: number) => {
    const diff = Date.now() - timestamp;
    if (diff < 5000) return 'Just now';
    if (diff < 60000) return `${Math.floor(diff / 1000)}s ago`;
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    return `${Math.floor(diff / 3600000)}h ago`;
  };

  return (
    <div className="glass-card p-3">
      <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2 mb-3">
        <Monitor className="w-4 h-4 text-green-400" />
        DEVICE REGISTRY
        <span className="ml-auto flex items-center gap-2 text-[10px]">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            {stats.onlineDevices}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-gray-400" />
            {stats.offlineDevices}
          </span>
        </span>
      </h3>

      <div className="flex gap-1 mb-3">
        {(['all', 'online', 'offline'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-1 px-2 py-1 rounded text-[10px] capitalize transition-all ${
              filter === f
                ? f === 'online' ? 'bg-green-500/30 text-green-400' :
                  f === 'offline' ? 'bg-gray-500/30 text-gray-400' :
                  'bg-cyan-500/30 text-cyan-400'
                : 'bg-white/5 text-gray-500 hover:bg-white/10'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-1 max-h-48 overflow-y-auto">
        {filteredDevices.slice(0, 20).map(device => (
          <div
            key={device.id}
            onClick={() => setSelectedDevice(device)}
            className={`p-2 rounded-lg cursor-pointer transition-all ${
              selectedDevice?.id === device.id
                ? 'bg-cyan-500/20 border border-cyan-500/50'
                : 'bg-black/20 hover:bg-black/30'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`${device.status === 'online' ? 'text-green-400' : 'text-gray-500'}`}>
                  {getDeviceIcon(device.type)}
                </span>
                <div>
                  <div className="text-xs font-medium text-white">{device.name}</div>
                  <div className="text-[10px] text-gray-500 font-mono">{device.id}</div>
                </div>
              </div>
              <div className="text-right">
                <div className={`flex items-center gap-1 text-[10px] ${
                  device.status === 'online' ? 'text-green-400' : 'text-gray-500'
                }`}>
                  {device.status === 'online' ? (
                    <Wifi className="w-3 h-3" />
                  ) : (
                    <WifiOff className="w-3 h-3" />
                  )}
                  {device.status}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedDevice && (
        <div className="mt-3 pt-3 border-t border-white/10">
          <div className="text-[10px] text-gray-500 mb-2">Device Details</div>
          <div className="bg-black/20 rounded-lg p-2 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-500">Name:</span>
              <span className="text-white">{selectedDevice.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Type:</span>
              <span className="text-cyan-400 capitalize">{selectedDevice.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">IP:</span>
              <span className="font-mono text-gray-400">{selectedDevice.ipAddress}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Firmware:</span>
              <span className="font-mono text-purple-400">{selectedDevice.firmware}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Last Seen:</span>
              <span className="flex items-center gap-1 text-gray-400">
                <Clock className="w-3 h-3" />
                {formatLastSeen(selectedDevice.lastSeen)}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] text-gray-500">
        <span>Showing {filteredDevices.length} of {devices.length}</span>
        <span className="flex items-center gap-1">
          <Server className="w-3 h-3" />
          MQTT Broker Connected
        </span>
      </div>
    </div>
  );
}

function Car(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
      <circle cx="7" cy="17" r="2" />
      <path d="M9 17h6" />
      <circle cx="17" cy="17" r="2" />
    </svg>
  );
}
