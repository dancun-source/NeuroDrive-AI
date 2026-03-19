import { useState, useRef, useCallback } from 'react';
import { Video, Film, Camera } from 'lucide-react';

interface VideoExportProps {
  isRunning: boolean;
  onExport?: (blob: Blob) => void;
}

export function VideoExport({ isRunning, onExport }: VideoExportProps) {
  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedFrames, setCapturedFrames] = useState<number>(0);
  const [exportProgress, setExportProgress] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startCapture = useCallback(async () => {
    try {
      const canvas = document.querySelector('canvas');
      if (!canvas) return;

      const stream = canvas.captureStream(30);
      
      const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : 'video/webm';

      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `ai-vehicle-ecosystem-${Date.now()}.webm`;
        a.click();
        
        URL.revokeObjectURL(url);
        setCapturedFrames(0);
        
        if (onExport) {
          onExport(blob);
        }
      };

      mediaRecorder.start(100);
      setIsCapturing(true);
      setCapturedFrames(0);

      const captureInterval = setInterval(() => {
        setCapturedFrames(prev => prev + 1);
      }, 100);

      mediaRecorder.onstop = () => {
        clearInterval(captureInterval);
        const blob = new Blob(chunksRef.current, { type: mimeType });
        
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `ai-vehicle-ecosystem-${Date.now()}.webm`;
        a.click();
        
        setIsCapturing(false);
        setCapturedFrames(0);
      };
    } catch (error) {
      console.error('Failed to start capture:', error);
    }
  }, [onExport]);

  const stopCapture = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsCapturing(false);
  }, []);

  const captureScreenshot = useCallback(() => {
    const canvas = document.querySelector('canvas');
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `ai-vehicle-ecosystem-screenshot-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  const captureFrames = useCallback(async () => {
    const canvas = document.querySelector('canvas') as HTMLCanvasElement;
    if (!canvas) return;

    setExportProgress(0);
    const frames: string[] = [];
    const duration = 10;
    const fps = 30;
    const totalFrames = duration * fps;

    for (let i = 0; i < totalFrames; i++) {
      frames.push(canvas.toDataURL('image/png'));
      setExportProgress(Math.round((i / totalFrames) * 100));
      await new Promise(res => setTimeout(res, 10));
    }

    const blob = new Blob(
      [JSON.stringify({ frames, timestamp: Date.now() })],
      { type: 'application/json' }
    );

    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `ai-vehicle-ecosystem-frames-${Date.now()}.json`;
    a.click();

    setExportProgress(0);
  }, []);

  return (
    <div className="glass-card p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2">
          <Video className="w-4 h-4 text-purple-400" />
          VIDEO EXPORT
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        {!isCapturing ? (
          <button
            onClick={startCapture}
            disabled={!isRunning}
            className={`col-span-2 flex items-center justify-center gap-2 p-3 rounded-lg transition-all ${
              isRunning
                ? 'bg-red-500/30 text-red-400 hover:bg-red-500/50'
                : 'bg-gray-500/20 text-gray-500 cursor-not-allowed'
            }`}
          >
            <Video className="w-4 h-4" />
            <span className="text-sm font-medium">Record Video</span>
            {isCapturing && <span className="animate-pulse">●</span>}
          </button>
        ) : (
          <button
            onClick={stopCapture}
            className="col-span-2 flex items-center justify-center gap-2 p-3 rounded-lg bg-red-500/30 text-red-400 hover:bg-red-500/50 transition-all animate-pulse"
          >
            <Video className="w-4 h-4" />
            <span className="text-sm font-medium">Stop Recording</span>
            <span className="text-xs">({capturedFrames} frames)</span>
          </button>
        )}

        <button
          onClick={captureScreenshot}
          disabled={!isRunning}
          className={`flex items-center justify-center gap-2 p-2 rounded-lg transition-all ${
            isRunning
              ? 'bg-blue-500/20 text-blue-400 hover:bg-blue-500/30'
              : 'bg-gray-500/20 text-gray-500 cursor-not-allowed'
          }`}
        >
          <Camera className="w-4 h-4" />
          <span className="text-xs">Screenshot</span>
        </button>

        <button
          onClick={captureFrames}
          disabled={!isRunning}
          className={`flex items-center justify-center gap-2 p-2 rounded-lg transition-all ${
            isRunning
              ? 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30'
              : 'bg-gray-500/20 text-gray-500 cursor-not-allowed'
          }`}
        >
          <Film className="w-4 h-4" />
          <span className="text-xs">Export Frames</span>
        </button>
      </div>

      {exportProgress > 0 && (
        <div className="mb-3">
          <div className="flex justify-between text-[10px] text-gray-500 mb-1">
            <span>Exporting...</span>
            <span>{exportProgress}%</span>
          </div>
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-purple-500 transition-all duration-100"
              style={{ width: `${exportProgress}%` }}
            />
          </div>
        </div>
      )}

      <div className="text-[10px] text-gray-500">
        <span>Record up to 5 minutes of simulation</span>
      </div>
    </div>
  );
}
