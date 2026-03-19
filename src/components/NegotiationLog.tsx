import { NegotiationResult } from '../types';
import { GitMerge, AlertTriangle, Fuel, Navigation, MessageSquare } from 'lucide-react';

interface NegotiationLogProps {
  negotiations: NegotiationResult[];
}

export function NegotiationLog({ negotiations }: NegotiationLogProps) {
  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'intersection': return <Navigation className="w-4 h-4" />;
      case 'merge': return <GitMerge className="w-4 h-4" />;
      case 'emergency': return <AlertTriangle className="w-4 h-4" />;
      case 'fuel_critical': return <Fuel className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getTypeStyles = (type: string) => {
    switch (type) {
      case 'intersection':
        return {
          border: 'border-l-cyan-500',
          bg: 'bg-gradient-to-r from-cyan-500/5 to-transparent',
          icon: 'text-cyan-400',
          badge: 'bg-cyan-500/20 text-cyan-400'
        };
      case 'merge':
        return {
          border: 'border-l-green-500',
          bg: 'bg-gradient-to-r from-green-500/5 to-transparent',
          icon: 'text-green-400',
          badge: 'bg-green-500/20 text-green-400'
        };
      case 'emergency':
        return {
          border: 'border-l-red-500',
          bg: 'bg-gradient-to-r from-red-500/5 to-transparent',
          icon: 'text-red-400',
          badge: 'bg-red-500/20 text-red-400'
        };
      case 'fuel_critical':
        return {
          border: 'border-l-orange-500',
          bg: 'bg-gradient-to-r from-orange-500/5 to-transparent',
          icon: 'text-orange-400',
          badge: 'bg-orange-500/20 text-orange-400'
        };
      default:
        return {
          border: 'border-l-gray-500',
          bg: 'bg-gray-500/5',
          icon: 'text-gray-400',
          badge: 'bg-gray-500/20 text-gray-400'
        };
    }
  };

  return (
    <div className="glass-card p-4 h-full flex flex-col">
      <h3 className="font-orbitron text-sm font-semibold mb-3 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
        <span className="text-gray-300">Negotiation Log</span>
        <span className="text-xs text-gray-500 ml-auto">({negotiations.length})</span>
      </h3>
      
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
        {negotiations.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500 py-12">
            <MessageSquare className="w-12 h-12 mb-3 opacity-30" />
            <p className="text-sm">No negotiations recorded</p>
            <p className="text-xs text-gray-600 mt-1">Start simulation to observe vehicle interactions</p>
          </div>
        ) : (
          negotiations.slice(0, 20).map((neg, index) => {
            const styles = getTypeStyles(neg.type);
            return (
              <div
                key={neg.id}
                className={`p-3 rounded-lg border-l-4 ${styles.border} ${styles.bg} slide-in`}
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className={styles.icon}>{getTypeIcon(neg.type)}</span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${styles.icon}`}>
                      {neg.type.replace('_', ' ')}
                    </span>
                  </div>
                  <span className="text-[9px] text-gray-500 font-mono">
                    {neg.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                
                <div className="text-xs text-gray-200 mb-2 font-medium">
                  {neg.outcome}
                </div>
                
                <div className="flex flex-wrap gap-1 mb-2">
                  {neg.vehiclesInvolved.map((vid, i) => (
                    <span
                      key={vid}
                      className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        i === 0 ? styles.badge : 'bg-gray-500/20 text-gray-400'
                      }`}
                    >
                      {vid}
                    </span>
                  ))}
                  {neg.priorityOrder && neg.priorityOrder.length > 0 && (
                    <span className="text-[9px] text-gray-500 ml-1 self-center">
                      → Priority: {neg.priorityOrder[0]}
                    </span>
                  )}
                </div>

                <div className="text-[10px] text-gray-500 leading-relaxed">
                  💡 {neg.reasoning}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
