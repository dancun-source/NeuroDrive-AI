import { useEffect, useRef, useState } from 'react';
import { 
  Brain, 
  AlertTriangle, 
  Zap, 
  GitBranch, 
  TrendingUp,
  Shield,
  Car
} from 'lucide-react';

interface AIConsoleProps {
  logs: any[];
}

export function AIConsole({ logs }: AIConsoleProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [logs.length]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'decision':
        return <Brain className="w-4 h-4 text-cyan-400" />;
      case 'prediction':
        return <TrendingUp className="w-4 h-4 text-blue-400" />;
      case 'negotiation':
        return <GitBranch className="w-4 h-4 text-purple-400" />;
      case 'optimization':
        return <Zap className="w-4 h-4 text-green-400" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-orange-400" />;
      case 'learning':
        return <Shield className="w-4 h-4 text-pink-400" />;
      default:
        return <Brain className="w-4 h-4 text-gray-400" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'decision':
        return 'border-cyan-500 bg-cyan-500/10';
      case 'prediction':
        return 'border-blue-500 bg-blue-500/10';
      case 'negotiation':
        return 'border-purple-500 bg-purple-500/10';
      case 'optimization':
        return 'border-green-500 bg-green-500/10';
      case 'warning':
        return 'border-orange-500 bg-orange-500/10';
      case 'learning':
        return 'border-pink-500 bg-pink-500/10';
      default:
        return 'border-gray-500 bg-gray-500/10';
    }
  };

  const getTypeBg = (type: string) => {
    switch (type) {
      case 'decision':
        return 'from-cyan-500 to-blue-500';
      case 'prediction':
        return 'from-blue-500 to-purple-500';
      case 'negotiation':
        return 'from-purple-500 to-pink-500';
      case 'optimization':
        return 'from-green-500 to-cyan-500';
      case 'warning':
        return 'from-orange-500 to-red-500';
      case 'learning':
        return 'from-pink-500 to-purple-500';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const formatTime = (date: Date) => {
    const d = new Date(date);
    return d.toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div 
      ref={scrollRef}
      className="h-full overflow-y-auto font-mono text-xs p-2 space-y-2 bg-black/40 scrollbar-thin"
      onScroll={(e) => {
        const target = e.target as HTMLDivElement;
        setAutoScroll(target.scrollTop < 50);
      }}
    >
      {logs.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-500">
          <div className="text-center">
            <Brain className="w-12 h-12 mx-auto mb-3 opacity-30 animate-pulse" />
            <p className="text-sm font-bold">AI SYSTEM ACTIVE</p>
            <p className="text-[10px] mt-1 text-gray-600">Monitoring simulation...</p>
          </div>
        </div>
      ) : (
        <>
          {/* Live indicator */}
          <div className="sticky top-0 bg-black/80 py-1 px-2 rounded flex items-center gap-2 mb-2 z-10">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[10px] text-green-400 font-bold">LIVE</span>
            <span className="text-[10px] text-gray-500 ml-auto">{logs.length} events</span>
          </div>
          
          {logs.map((log, index) => (
            <div
              key={log.id}
              className={`border-l-4 rounded-r p-3 ${getTypeColor(log.type)} transition-all hover:scale-[1.01]`}
              style={{ 
                animationDelay: `${index * 50}ms`,
                background: `linear-gradient(90deg, var(--tw-gradient-stops))`
              }}
            >
              <div className="flex items-start gap-2">
                <div className={`p-1.5 rounded-lg bg-gradient-to-r ${getTypeBg(log.type)}`}>
                  {getTypeIcon(log.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[9px] text-gray-500 font-mono">
                      {formatTime(log.timestamp)}
                    </span>
                    <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-gradient-to-r ${getTypeBg(log.type)} text-white`}>
                      {log.type}
                    </span>
                    {log.vehicleId && (
                      <span className="text-[9px] text-cyan-400 flex items-center gap-1">
                        <Car className="w-3 h-3" />
                        {log.vehicleId}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-white font-bold mb-1 leading-tight">
                    {log.message}
                  </div>
                  {log.details && (
                    <div className="text-[10px] text-gray-400 leading-relaxed">
                      {log.details}
                    </div>
                  )}
                  {log.confidence !== undefined && (
                    <div className="mt-1 flex items-center gap-2">
                      <div className="flex-1 h-1 bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full bg-gradient-to-r ${getTypeBg(log.type)}`}
                          style={{ width: `${log.confidence * 100}%` }}
                        />
                      </div>
                      <span className="text-[9px] text-gray-500">
                        {Math.round(log.confidence * 100)}%
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
