import { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { SimulationState } from '../types';

export function RealTalkingAI({ state }: { state: SimulationState }) {
  const [isEnabled, setIsEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [volume, setVolume] = useState(0.8);
  const [speed, setSpeed] = useState(1.0);
  
  const lastNarrationRef = useRef<number>(0);
  const cooldownRef = useRef<boolean>(false);

  const narrate = useCallback((text: string) => {
    if (!isEnabled || cooldownRef.current) return;
    
    const now = Date.now();
    if (now - lastNarrationRef.current < 3000) return;
    
    speechSynthesis.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = speed;
    utterance.volume = volume;
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      cooldownRef.current = false;
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      cooldownRef.current = false;
    };
    
    lastNarrationRef.current = now;
    cooldownRef.current = true;
    speechSynthesis.speak(utterance);
  }, [isEnabled, volume, speed]);

  useEffect(() => {
    if (!isEnabled) return;
    
    const checkState = () => {
      const emergencies = state.vehicles.filter(v => v.type === 'emergency');
      if (emergencies.length > 0) {
        narrate("Emergency vehicle detected. Priority clearance initiated.");
        return;
      }
      
      const lowFuel = state.vehicles.filter(v => v.fuelLevel < 15);
      if (lowFuel.length > 0) {
        narrate(`${lowFuel[0].name} fuel critical. Routing to nearest station.`);
        return;
      }
      
      const hazards = state.hazards.filter(h => !h.resolved);
      if (hazards.length > 0) {
        narrate("Incident detected. Traffic management activated.");
      }
    };
    
    const interval = setInterval(checkState, 5000);
    return () => clearInterval(interval);
  }, [isEnabled, state, narrate]);

  useEffect(() => {
    return () => {
      speechSynthesis.cancel();
    };
  }, []);

  return (
    <div className="bg-black/60 p-2 rounded-lg border border-green-500/30">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {isSpeaking ? (
            <Volume2 className="w-4 h-4 text-green-400 animate-pulse" />
          ) : isEnabled ? (
            <Mic className="w-4 h-4 text-green-400" />
          ) : (
            <MicOff className="w-4 h-4 text-gray-400" />
          )}
          <span className="text-[10px] text-green-400 font-bold">AI VOICE</span>
        </div>
        
        <button
          onClick={() => setIsEnabled(!isEnabled)}
          className={`px-3 py-1 rounded text-[9px] font-bold ${
            isEnabled 
              ? 'bg-red-500 text-white' 
              : 'bg-green-500 text-white'
          }`}
        >
          {isEnabled ? 'STOP' : 'START'}
        </button>
      </div>

      {isEnabled && (
        <div className="flex items-center gap-2 text-[9px]">
          <button
            onClick={() => narrate("AI Voice System activated. All systems operational.")}
            className="px-2 py-1 rounded bg-cyan-500 text-white text-[9px]"
          >
            TEST
          </button>
          
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="bg-gray-700 text-white px-1 py-0.5 rounded text-[8px]"
          >
            <option value="0.7">0.7x</option>
            <option value="1.0">1.0x</option>
            <option value="1.2">1.2x</option>
          </select>
          
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-16"
          />
        </div>
      )}
    </div>
  );
}
