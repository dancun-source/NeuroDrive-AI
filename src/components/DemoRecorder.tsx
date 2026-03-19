import { useState, useRef, useCallback } from 'react';
import { Circle, Square, Play, Pause, RotateCcw, Download, Camera } from 'lucide-react';

interface RecordingFrame {
  timestamp: number;
  state: {
    vehicles: number;
    efficiency: number;
    hazards: number;
    negotiations: number;
  };
  thumbnail?: string;
}

interface DemoRecorderProps {
  isRunning: boolean;
  onRecord: (recording: RecordingFrame[]) => void;
}

export function DemoRecorder({ isRunning, onRecord }: DemoRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recording, setRecording] = useState<RecordingFrame[]>([]);
  const [duration, setDuration] = useState(0);
  const startTimeRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startRecording = useCallback(() => {
    setIsRecording(true);
    setIsPaused(false);
    setRecording([]);
    startTimeRef.current = Date.now();
    pausedTimeRef.current = 0;

    intervalRef.current = setInterval(() => {
      if (!isPaused) {
        setDuration(Date.now() - startTimeRef.current - pausedTimeRef.current);
      }
    }, 100);
  }, [isPaused]);

  const pauseRecording = useCallback(() => {
    if (isPaused) {
      const now = Date.now();
      const currentDuration = now - startTimeRef.current - pausedTimeRef.current;
      pausedTimeRef.current = 0;
      setDuration(currentDuration);
      setIsPaused(false);
      intervalRef.current = setInterval(() => {
        setDuration(Date.now() - startTimeRef.current - pausedTimeRef.current);
      }, 100);
    } else {
      pausedTimeRef.current = Date.now() - (startTimeRef.current + pausedTimeRef.current + duration);
      setIsPaused(true);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
  }, [isPaused, duration]);

  const stopRecording = useCallback(() => {
    setIsRecording(false);
    setIsPaused(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    onRecord(recording);
  }, [recording, onRecord]);

  const resetRecording = useCallback(() => {
    setRecording([]);
    setDuration(0);
    pausedTimeRef.current = 0;
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, []);

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="glass-card p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2">
          <Camera className="w-4 h-4 text-red-400" />
          DEMO RECORDER
        </h3>
        {isRecording && (
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isPaused ? 'bg-yellow-400' : 'bg-red-500 animate-pulse'}`} />
            <span className="text-xs font-mono text-gray-300">{formatTime(duration)}</span>
          </div>
        )}
      </div>

      <div className="flex gap-2 mb-3">
        {!isRecording ? (
          <button
            onClick={startRecording}
            disabled={!isRunning}
            className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg transition-all ${
              isRunning ? 'bg-red-500/30 text-red-400 hover:bg-red-500/50' : 'bg-gray-500/20 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Circle className="w-4 h-4" fill="currentColor" />
            <span className="text-sm font-medium">Record</span>
          </button>
        ) : (
          <>
            <button
              onClick={pauseRecording}
              className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg transition-all ${
                isPaused ? 'bg-green-500/30 text-green-400 hover:bg-green-500/50' : 'bg-yellow-500/30 text-yellow-400 hover:bg-yellow-500/50'
              }`}
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              <span className="text-sm font-medium">{isPaused ? 'Resume' : 'Pause'}</span>
            </button>
            <button
              onClick={stopRecording}
              className="flex-1 flex items-center justify-center gap-2 p-3 rounded-lg bg-red-500/30 text-red-400 hover:bg-red-500/50 transition-all"
            >
              <Square className="w-4 h-4" fill="currentColor" />
              <span className="text-sm font-medium">Stop</span>
            </button>
          </>
        )}
      </div>

      {recording.length > 0 && (
        <div className="mt-3 pt-3 border-t border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-gray-500">Recording saved</span>
            <div className="flex gap-1">
              <button
                onClick={resetRecording}
                className="p-1 hover:bg-white/10 rounded text-gray-500 hover:text-red-400"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
              <button className="p-1 hover:bg-white/10 rounded text-gray-500 hover:text-cyan-400">
                <Download className="w-3 h-3" />
              </button>
            </div>
          </div>
          <div className="text-xs text-gray-400">
            {recording.length} frames captured
          </div>
        </div>
      )}

      <div className="mt-3 text-[10px] text-gray-500">
        {!isRecording && !isRunning && (
          <span>Start simulation to begin recording</span>
        )}
        {!isRecording && isRunning && (
          <span>Click Record to capture this demo session</span>
        )}
        {isRecording && !isPaused && (
          <span className="text-red-400 animate-pulse">● REC</span>
        )}
        {isRecording && isPaused && (
          <span className="text-yellow-400">⏸ PAUSED</span>
        )}
      </div>
    </div>
  );
}
