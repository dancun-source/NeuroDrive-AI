import { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { SimulationState } from '../types';

interface VoiceOverProps {
  state: SimulationState;
  selectedVehicleId?: string | null;
}

interface QueuedAnnouncement {
  text: string;
  priority: 'high' | 'medium' | 'low';
  timestamp: number;
}

export function VoiceOver({ state, selectedVehicleId }: VoiceOverProps) {
  const [isEnabled, setIsEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const queueRef = useRef<QueuedAnnouncement[]>([]);
  const lastAnnouncedRef = useRef<{
    emergencies: Set<string>;
    fuelWarnings: Set<string>;
    hazards: Set<string>;
    negotiations: Set<string>;
    jamWarnings: Set<string>;
  }>({
    emergencies: new Set(),
    fuelWarnings: new Set(),
    hazards: new Set(),
    negotiations: new Set(),
    jamWarnings: new Set(),
  });
  const announcementHistoryRef = useRef<string[]>([]);
  const processingRef = useRef(false);

  const speak = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return;
    if (announcementHistoryRef.current.includes(text)) return;
    
    window.speechSynthesis.cancel();
    announcementHistoryRef.current.push(text);
    if (announcementHistoryRef.current.length > 20) {
      announcementHistoryRef.current.shift();
    }
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.volume = 1;
    utterance.rate = 0.95;
    utterance.pitch = 1;
    
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => 
      v.lang.startsWith('en') && (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Samantha'))
    ) || voices.find(v => v.lang.startsWith('en'));
    
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      processQueue();
    };
    utterance.onerror = () => setIsSpeaking(false);
    
    window.speechSynthesis.speak(utterance);
  }, []);

  const queueAnnouncement = useCallback((text: string, priority: 'high' | 'medium' | 'low') => {
    queueRef.current.push({ text, priority, timestamp: Date.now() });
    queueRef.current.sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }, []);

  const processQueue = useCallback(() => {
    if (processingRef.current || !isEnabled) return;
    if (queueRef.current.length === 0) return;
    
    const announcement = queueRef.current.shift();
    if (announcement) {
      processingRef.current = true;
      speak(announcement.text);
      setTimeout(() => {
        processingRef.current = false;
        processQueue();
      }, 100);
    }
  }, [isEnabled, speak]);

  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  useEffect(() => {
    if (!isEnabled || !state.isRunning) {
      queueRef.current = [];
      window.speechSynthesis?.cancel();
      return;
    }

    const vehicles = state.vehicles;
    const hazards = state.hazards;
    const negotiations = state.negotiations;

    // Emergency vehicles - HIGH priority
    vehicles.forEach(v => {
      if (v.status === 'emergency' && !lastAnnouncedRef.current.emergencies.has(v.id)) {
        queueAnnouncement(
          `Emergency vehicle ${v.name} activated! All vehicles clear the path.`,
          'high'
        );
        lastAnnouncedRef.current.emergencies.add(v.id);
      } else if (v.status !== 'emergency') {
        lastAnnouncedRef.current.emergencies.delete(v.id);
      }
    });

    // Low fuel warnings - HIGH priority
    vehicles.forEach(v => {
      const fuelKey = `${v.id}-${Math.floor(v.fuelLevel)}`;
      if (v.fuelLevel < 15 && !lastAnnouncedRef.current.fuelWarnings.has(fuelKey)) {
        const nearest = state.fuelStations.reduce((best, station) => {
          const dx = (station.location.x || 0) - (v.location.x || 0);
          const dy = (station.location.y || 0) - (v.location.y || 0);
          const dist = Math.sqrt(dx * dx + dy * dy);
          return dist < best.dist ? { station, dist } : best;
        }, { station: state.fuelStations[0], dist: Infinity });
        const stationName = nearest?.station?.name || 'nearest station';

        if (v.fuelLevel < 5) {
          queueAnnouncement(
            `Critical fuel alert! ${v.name} at ${v.fuelLevel.toFixed(0)} percent. Navigate to ${stationName} immediately.`,
            'high'
          );
        } else {
          queueAnnouncement(
            `Fuel warning for ${v.name}. ${v.fuelLevel.toFixed(0)} percent remaining. ${stationName} available nearby.`,
            'medium'
          );
        }
        lastAnnouncedRef.current.fuelWarnings.add(fuelKey);
      } else if (v.fuelLevel >= 15) {
        lastAnnouncedRef.current.fuelWarnings.delete(fuelKey);
      }
    });

    // Hazard alerts - HIGH priority
    hazards.filter(h => !h.resolved).forEach(h => {
      if (!lastAnnouncedRef.current.hazards.has(h.id)) {
        const severityText = h.severity === 'critical' ? 'Critical hazard ahead!' :
          h.severity === 'high' ? 'Warning! Hazard detected.' :
          'Hazard reported on road.';
        
        queueAnnouncement(
          `${severityText} ${h.type} on segment ${h.segmentId}. ${h.description}`,
          h.severity === 'critical' || h.severity === 'high' ? 'high' : 'medium'
        );
        lastAnnouncedRef.current.hazards.add(h.id);
      }
    });

    // Traffic congestion updates
    state.roadSegments.forEach(segment => {
      if (segment.congestionLevel > 70 && !lastAnnouncedRef.current.jamWarnings.has(`seg-${segment.id}`)) {
        queueAnnouncement(
          `Heavy traffic detected on segment ${segment.id}. ${segment.congestionLevel.toFixed(0)} percent congestion. Seeking alternative routes.`,
          'medium'
        );
        lastAnnouncedRef.current.jamWarnings.add(`seg-${segment.id}`);
      } else if (segment.congestionLevel < 50) {
        lastAnnouncedRef.current.jamWarnings.delete(`seg-${segment.id}`);
      }
    });

    // V2V Negotiations - LOW priority
    negotiations.slice(0, 2).forEach(n => {
      if (!lastAnnouncedRef.current.negotiations.has(n.id)) {
        queueAnnouncement(
          `Vehicle coordination: ${n.type} negotiation in progress. ${n.outcome}`,
          'low'
        );
        lastAnnouncedRef.current.negotiations.add(n.id);
      }
    });

    // Selected vehicle updates
    if (selectedVehicleId) {
      const selected = vehicles.find(v => v.id === selectedVehicleId);
      if (selected) {
        if (selected.status === 'refueling') {
          queueAnnouncement(`${selected.name} now refueling at station.`, 'medium');
        } else if (selected.status === 'yielding') {
          queueAnnouncement(`${selected.name} yielding at intersection.`, 'low');
        }
      }
    }

    // Fleet efficiency updates
    if (state.stats.fleetEfficiencyScore > 90) {
      queueAnnouncement(`Fleet performing excellently at ${state.stats.fleetEfficiencyScore.toFixed(0)} percent efficiency.`, 'low');
    }

    processQueue();
  }, [state, isEnabled, selectedVehicleId, queueAnnouncement, processQueue]);

  useEffect(() => {
    if (!isEnabled) {
      queueRef.current = [];
      window.speechSynthesis?.cancel();
    }
  }, [isEnabled]);

  const handleToggle = () => {
    const newState = !isEnabled;
    setIsEnabled(newState);
    
    if (newState) {
      queueRef.current = [];
      Object.keys(lastAnnouncedRef.current).forEach(key => {
        lastAnnouncedRef.current[key as keyof typeof lastAnnouncedRef.current].clear();
      });
      
      speak('Voice assistant activated. AI will provide real-time driving updates, emergency alerts, and traffic information.');
      
      setTimeout(() => {
        speak(`${state.vehicles.length} vehicles active. Simulation ${state.isRunning ? 'running' : 'paused'}.`);
      }, 2000);
    } else {
      window.speechSynthesis.cancel();
      queueRef.current = [];
      setIsSpeaking(false);
    }
  };

  const announcements = queueRef.current;

  return (
    <div className="bg-gray-900 p-4 rounded-lg border-2 border-cyan-500">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-lg text-white flex items-center gap-2">
          <Volume2 className={`w-6 h-6 ${isSpeaking ? 'text-green-400 animate-pulse' : 'text-cyan-400'}`} />
          AI VOICE
        </h3>
        {isSpeaking && (
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-xs text-green-400">Speaking</span>
          </div>
        )}
      </div>

      <button
        onClick={handleToggle}
        className={`w-full flex items-center justify-center gap-3 p-4 rounded-lg transition-all font-bold text-lg ${
          isEnabled
            ? 'bg-red-600 text-white hover:bg-red-500'
            : 'bg-cyan-500 text-black hover:bg-cyan-400'
        }`}
      >
        {isEnabled ? (
          <>
            <MicOff className="w-6 h-6" />
            STOP
          </>
        ) : (
          <>
            <Mic className="w-6 h-6" />
            START
          </>
        )}
      </button>

      <div className="mt-3 text-center text-sm text-gray-400">
        {isEnabled ? (
          <span className="text-cyan-400">Monitoring simulation...</span>
        ) : (
          <span>Click START to enable voice</span>
        )}
      </div>

      {isEnabled && (
        <div className="mt-3 space-y-2">
          <div className="text-[10px] text-gray-500 uppercase tracking-wider">Queue</div>
          <div className="max-h-24 overflow-y-auto space-y-1">
            {announcements.slice(0, 3).map((a, i) => (
              <div
                key={`${a.timestamp}-${i}`}
                className={`text-xs p-1.5 rounded ${
                  a.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                  a.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-gray-700/50 text-gray-400'
                }`}
              >
                {a.text.substring(0, 50)}...
              </div>
            ))}
            {announcements.length === 0 && (
              <div className="text-xs text-gray-600">No pending announcements</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
