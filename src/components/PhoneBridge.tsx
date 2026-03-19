import { useState, useRef } from 'react';
import { Smartphone, Usb, Wifi, Battery, BatteryCharging, Activity, MapPin, Plug, CheckCircle, AlertTriangle } from 'lucide-react';
import { phoneBridge, PhoneSensors, PhoneInfo, GPSLocation } from '../services/PhoneBridgeService';
import { realPhoneBridge, RealPhoneData } from '../services/RealPhoneBridgeService';

interface PhoneBridgeProps {
  onSteeringChange?: (steer: number, throttle: number) => void;
}

export function PhoneBridge({ onSteeringChange }: PhoneBridgeProps) {
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [connectionType, setConnectionType] = useState<'none' | 'browser' | 'usb' | 'adb'>('none');
  const [sensors, setSensors] = useState<PhoneSensors | null>(null);
  const [phoneInfo, setPhoneInfo] = useState<PhoneInfo | null>(null);
  const [gpsLocation, setGPSLocation] = useState<GPSLocation | null>(null);
  const [realData, setRealData] = useState<RealPhoneData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'browser' | 'usb'>('usb');
  const steeringRef = useRef({ steer: 0, throttle: 0 });

  // Connect via USB ADB (Real Connection)
  const connectUSB = async () => {
    setConnecting(true);
    setError(null);
    
    try {
      const success = await realPhoneBridge.connect();
      if (success) {
        setConnected(true);
        setConnectionType('usb');
        
        realPhoneBridge.onData((data) => {
          setRealData(data);
          
          if (data.connected) {
            // Update sensors from real data
            setSensors(data.sensors);
            
            // Update GPS
            setGPSLocation({
              lat: data.gps.lat,
              lng: data.gps.lng,
              altitude: data.gps.altitude,
              speed: data.gps.speed,
              accuracy: data.gps.accuracy,
              heading: data.gps.heading,
            } as unknown as GPSLocation);
            
            // Update phone info
            setPhoneInfo({
              batteryLevel: data.battery.level,
              batteryCharging: data.battery.charging,
              lastUpdate: Date.now(),
            } as unknown as PhoneInfo);
            
            // Update steering
            if (data.steering) {
              steeringRef.current = data.steering;
              if (onSteeringChange) {
                onSteeringChange(data.steering.steer, data.steering.throttle);
              }
            }
          }
        });
      } else {
        setError('Failed to connect to Phone Bridge server. Make sure phone_bridge.py is running.');
      }
    } catch (err) {
      setError('Failed to connect. Check if Python bridge is running.');
      console.error(err);
    } finally {
      setConnecting(false);
    }
  };

  // Connect via Browser APIs (Fallback)
  const connectBrowser = async () => {
    setConnecting(true);
    setError(null);
    
    try {
      const success = await phoneBridge.connect();
      if (success) {
        setConnected(true);
        setConnectionType('browser');
        
        phoneBridge.onSensorsChange((s) => {
          setSensors(s);
          const steering = phoneBridge.getSteeringValue();
          steeringRef.current = steering;
          if (onSteeringChange) {
            onSteeringChange(steering.steer, steering.throttle);
          }
        });
        
        phoneBridge.onGPSChange((loc) => {
          setGPSLocation(loc);
        });
        
        phoneBridge.onBatteryChange((info) => {
          setPhoneInfo(info);
        });
        
        setPhoneInfo(phoneBridge.getPhoneInfo());
      }
    } catch (err) {
      setError('Failed to connect to phone sensors');
      console.error(err);
    } finally {
      setConnecting(false);
    }
  };

  const connect = () => {
    if (mode === 'usb') {
      connectUSB();
    } else {
      connectBrowser();
    }
  };

  const disconnect = () => {
    if (connectionType === 'usb') {
      realPhoneBridge.disconnect();
    } else {
      phoneBridge.disconnect();
    }
    setConnected(false);
    setConnectionType('none');
    setSensors(null);
    setGPSLocation(null);
    setPhoneInfo(null);
    setRealData(null);
  };

  const getBatteryIcon = () => {
    const level = phoneInfo?.batteryLevel ?? realData?.battery.level ?? 0;
    const charging = phoneInfo?.batteryCharging ?? realData?.battery.charging ?? false;
    
    if (charging) return <BatteryCharging className="w-5 h-5" />;
    if (level > 80) return <Battery className="w-5 h-5 text-green-400" />;
    if (level > 20) return <Battery className="w-5 h-5 text-yellow-400" />;
    return <Battery className="w-5 h-5 text-red-400" />;
  };

  return (
    <div className="glass-card p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-orange-400" />
          PHONE BRIDGE
          {connected && (
            <span className={`px-1.5 py-0.5 rounded text-[9px] ${
              connectionType === 'usb' ? 'bg-green-500/30 text-green-400' : 'bg-cyan-500/30 text-cyan-400'
            }`}>
              {connectionType === 'usb' ? 'REAL USB' : 'BROWSER'}
            </span>
          )}
        </h3>
        <div className="flex items-center gap-2">
          {connected ? (
            <>
              <span className={`w-2 h-2 rounded-full ${
                connectionType === 'usb' ? 'bg-green-400' : 'bg-cyan-400'
              } animate-pulse`} />
              <span className="text-[10px] text-green-400">Connected</span>
            </>
          ) : (
            <span className="text-[10px] text-gray-500">Disconnected</span>
          )}
        </div>
      </div>

      {!connected ? (
        <div className="space-y-3">
          <div className="bg-black/20 rounded-lg p-3">
            <h4 className="text-xs font-semibold text-white mb-2">Connection Mode</h4>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setMode('usb')}
                className={`p-3 rounded-lg flex flex-col items-center transition-all ${
                  mode === 'usb' 
                    ? 'bg-green-500/30 border border-green-500/50' 
                    : 'bg-white/5 hover:bg-white/10 border border-transparent'
                }`}
              >
                <Usb className={`w-5 h-5 mb-1 ${mode === 'usb' ? 'text-green-400' : 'text-gray-400'}`} />
                <span className="text-[10px] font-medium">USB (Real)</span>
                <span className="text-[8px] text-gray-500">via ADB</span>
              </button>
              <button
                onClick={() => setMode('browser')}
                className={`p-3 rounded-lg flex flex-col items-center transition-all ${
                  mode === 'browser' 
                    ? 'bg-cyan-500/30 border border-cyan-500/50' 
                    : 'bg-white/5 hover:bg-white/10 border border-transparent'
                }`}
              >
                <Wifi className={`w-5 h-5 mb-1 ${mode === 'browser' ? 'text-cyan-400' : 'text-gray-400'}`} />
                <span className="text-[10px] font-medium">Browser</span>
                <span className="text-[8px] text-gray-500">Web APIs</span>
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-2 text-xs text-red-400 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-medium">Connection Error</div>
                <div className="text-red-400/70">{error}</div>
              </div>
            </div>
          )}

          <button
            onClick={connect}
            disabled={connecting}
            className={`w-full py-3 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 ${
              mode === 'usb' 
                ? 'bg-green-500/30 text-green-400 hover:bg-green-500/50 border border-green-500/50'
                : 'bg-cyan-500/30 text-cyan-400 hover:bg-cyan-500/50 border border-cyan-500/50'
            }`}
          >
            {connecting ? (
              <>
                <Activity className="w-4 h-4 animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <Plug className="w-4 h-4" />
                Connect via {mode === 'usb' ? 'USB ADB' : 'Browser'}
              </>
            )}
          </button>

          <div className="text-[10px] text-gray-500 text-center space-y-1">
            {mode === 'usb' && (
              <>
                <p className="text-yellow-400">⚡ Real IoT Connection</p>
                <p>1. Connect phone via USB</p>
                <p>2. Enable USB Debugging on phone</p>
                <p>3. Run: <code className="bg-black/30 px-1 rounded">python phone_bridge.py</code></p>
              </>
            )}
            {mode === 'browser' && (
              <p>Uses browser sensors - no setup required</p>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Connection Status */}
          {realData?.phone && (
            <div className="bg-black/20 rounded-lg p-2">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span className="text-xs font-medium text-white">{realData.phone.model}</span>
                <span className="text-[10px] text-gray-500">Android {realData.phone.android_version}</span>
              </div>
            </div>
          )}

          {/* Steering Visualization */}
          <div className="bg-black/20 rounded-lg p-3">
            <div className="text-[10px] text-gray-500 mb-2">STEERING</div>
            <div className="flex items-center justify-center gap-4">
              <div className="relative w-20 h-20">
                <div className="absolute inset-0 border-2 border-gray-600 rounded-full" />
                <div
                  className="absolute w-3 h-3 bg-green-400 rounded-full transition-all"
                  style={{
                    left: `${50 + steeringRef.current.steer * 40}%`,
                    top: `${50 - steeringRef.current.throttle * 40}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                />
              </div>
              <div className="text-center">
                <div className="text-lg font-mono text-green-400">
                  {(steeringRef.current.steer * 100).toFixed(0)}%
                </div>
                <div className="text-[10px] text-gray-500">Steering</div>
              </div>
            </div>
          </div>

          {/* Battery */}
          <div className="bg-black/20 rounded-lg p-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {getBatteryIcon()}
                <span className="text-sm font-mono text-white">
                  {phoneInfo?.batteryLevel ?? realData?.battery.level ?? 0}%
                </span>
                {(phoneInfo?.batteryCharging ?? realData?.battery.charging) && (
                  <span className="text-[10px] text-green-400">Charging</span>
                )}
              </div>
              {realData?.battery.temp && (
                <span className="text-[10px] text-gray-400">
                  {realData.battery.temp}°C
                </span>
              )}
            </div>
          </div>

          {/* GPS */}
          {gpsLocation && gpsLocation.lat !== 0 && (
            <div className="bg-black/20 rounded-lg p-2">
              <div className="text-[10px] text-gray-500 mb-2 flex items-center gap-1">
                <MapPin className="w-3 h-3" /> REAL GPS
                {connectionType === 'usb' && (
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div>
                  <span className="text-gray-500">Lat:</span>
                  <span className="ml-2 font-mono text-cyan-400">{gpsLocation.lat.toFixed(6)}</span>
                </div>
                <div>
                  <span className="text-gray-500">Lng:</span>
                  <span className="ml-2 font-mono text-cyan-400">{gpsLocation.lng.toFixed(6)}</span>
                </div>
                <div>
                  <span className="text-gray-500">Speed:</span>
                  <span className="ml-2 font-mono text-green-400">
                    {gpsLocation.speed ? (gpsLocation.speed * 3.6).toFixed(1) : 0} km/h
                  </span>
                </div>
                <div>
                  <span className="text-gray-500">Acc:</span>
                  <span className="ml-2 font-mono text-gray-400">±{gpsLocation.accuracy?.toFixed(0) || 0}m</span>
                </div>
              </div>
            </div>
          )}

          {/* Sensors */}
          {sensors && (
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-black/20 rounded-lg p-2">
                <div className="text-[10px] text-gray-500 mb-1">Accelerometer</div>
                <div className="font-mono text-[10px] space-y-0.5">
                  <div>X: <span className="text-cyan-400">{sensors.accelerometer.x.toFixed(1)}</span></div>
                  <div>Y: <span className="text-green-400">{sensors.accelerometer.y.toFixed(1)}</span></div>
                  <div>Z: <span className="text-yellow-400">{sensors.accelerometer.z.toFixed(1)}</span></div>
                </div>
              </div>
              <div className="bg-black/20 rounded-lg p-2">
                <div className="text-[10px] text-gray-500 mb-1">Gyroscope</div>
                <div className="font-mono text-[10px] space-y-0.5">
                  <div>α: <span className="text-cyan-400">{sensors.gyroscope.alpha.toFixed(0)}°</span></div>
                  <div>β: <span className="text-green-400">{sensors.gyroscope.beta.toFixed(0)}°</span></div>
                  <div>γ: <span className="text-yellow-400">{sensors.gyroscope.gamma.toFixed(0)}°</span></div>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={disconnect}
            className="w-full py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all text-xs"
          >
            Disconnect
          </button>
        </div>
      )}

      <div className="mt-3 pt-3 border-t border-white/10">
        <div className="text-[10px] text-gray-500">
          {connectionType === 'usb' && (
            <p className="text-green-400">✓ Real USB ADB - Live sensor data from your phone!</p>
          )}
          {connectionType === 'browser' && (
            <p>Browser sensors - Works without USB cable</p>
          )}
          {!connected && (
            <p>Select USB for real IoT or Browser for demo mode</p>
          )}
        </div>
      </div>
    </div>
  );
}
