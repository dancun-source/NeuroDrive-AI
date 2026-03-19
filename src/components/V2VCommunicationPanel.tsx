import { useState, useEffect, useRef } from 'react';
import { Radio, MessageSquare, AlertTriangle, Zap, Navigation, ChevronRight } from 'lucide-react';
import { SimulationState } from '../types';

interface V2VMessage {
  id: string;
  from: string;
  to: string | 'BROADCAST';
  type: 'position' | 'intent' | 'alert' | 'request' | 'response';
  content: string;
  timestamp: Date;
  delivered: boolean;
}

interface V2VCommunicationPanelProps {
  state: SimulationState;
  selectedVehicle?: string | null;
}

const MESSAGE_TEMPLATES = {
  position: (v: string) => `Position update from ${v}`,
  intent: (v: string) => `${v} intends to change lanes`,
  alert: (v: string) => `ALERT: ${v} detecting hazard`,
  request: (v: string) => `${v} requesting priority passage`,
  response: (v: string) => `${v} acknowledges, yielding`,
};

export function V2VCommunicationPanel({ state, selectedVehicle }: V2VCommunicationPanelProps) {
  const [messages, setMessages] = useState<V2VMessage[]>([]);
  const [showAll, setShowAll] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Simulate V2V messages
  useEffect(() => {
    const interval = setInterval(() => {
      if (!state.isRunning) return;

      const activeVehicles = state.vehicles.filter(v => v.status === 'negotiating' || v.status === 'yielding');
      if (activeVehicles.length === 0) return;

      const randomVehicle = activeVehicles[Math.floor(Math.random() * activeVehicles.length)];
      const messageTypes: V2VMessage['type'][] = ['position', 'intent', 'alert', 'request', 'response'];
      const randomType = messageTypes[Math.floor(Math.random() * messageTypes.length)];

      const newMessage: V2VMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        from: randomVehicle.id,
        to: Math.random() > 0.3 ? 'BROADCAST' : state.vehicles[Math.floor(Math.random() * state.vehicles.length)].id,
        type: randomType,
        content: MESSAGE_TEMPLATES[randomType](randomVehicle.name),
        timestamp: new Date(),
        delivered: Math.random() > 0.1,
      };

      setMessages(prev => [...prev.slice(-50), newMessage]);
    }, 2000);

    return () => clearInterval(interval);
  }, [state.isRunning, state.vehicles]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getMessageIcon = (type: V2VMessage['type']) => {
    switch (type) {
      case 'alert': return <AlertTriangle className="w-3 h-3 text-red-400" />;
      case 'request': return <Navigation className="w-3 h-3 text-orange-400" />;
      case 'response': return <Zap className="w-3 h-3 text-green-400" />;
      default: return <MessageSquare className="w-3 h-3 text-cyan-400" />;
    }
  };

  const getMessageColor = (type: V2VMessage['type']) => {
    switch (type) {
      case 'alert': return 'border-l-red-500';
      case 'request': return 'border-l-orange-500';
      case 'response': return 'border-l-green-500';
      case 'intent': return 'border-l-purple-500';
      default: return 'border-l-cyan-500';
    }
  };

  const activeNegotiations = state.negotiations.filter(n => n.outcome === 'pending');
  const displayedMessages = showAll ? messages : messages.slice(-10);

  return (
    <div className="glass-card p-3">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Radio className="w-4 h-4 text-purple-400" />
          <h3 className="font-orbitron text-xs font-semibold text-gray-300">V2V COMMUNICATION</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-[10px] text-gray-400">LIVE</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="bg-black/20 rounded-lg p-2 text-center">
          <div className="text-sm font-bold text-cyan-400">{messages.length}</div>
          <div className="text-[8px] text-gray-500">Messages</div>
        </div>
        <div className="bg-black/20 rounded-lg p-2 text-center">
          <div className="text-sm font-bold text-purple-400">{activeNegotiations.length}</div>
          <div className="text-[8px] text-gray-500">Active</div>
        </div>
        <div className="bg-black/20 rounded-lg p-2 text-center">
          <div className="text-sm font-bold text-green-400">
            {messages.filter(m => m.delivered).length}
          </div>
          <div className="text-[8px] text-gray-500">Delivered</div>
        </div>
      </div>

      {/* Messages */}
      <div className="space-y-1 max-h-48 overflow-y-auto scrollbar-thin mb-3">
        {displayedMessages.length === 0 ? (
          <div className="text-center py-4 text-[10px] text-gray-500">
            No V2V messages yet
          </div>
        ) : (
          displayedMessages.map(msg => (
            <div
              key={msg.id}
              className={`bg-black/20 rounded p-2 border-l-2 ${getMessageColor(msg.type)}`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1">
                  {getMessageIcon(msg.type)}
                  <span className="text-[9px] font-bold text-white">{msg.from}</span>
                  {msg.to !== 'BROADCAST' && (
                    <>
                      <ChevronRight className="w-2 h-2 text-gray-500" />
                      <span className="text-[9px] text-gray-400">{msg.to}</span>
                    </>
                  )}
                  {msg.to === 'BROADCAST' && (
                    <span className="text-[8px] px-1 rounded bg-purple-500/30 text-purple-400">BCAST</span>
                  )}
                </div>
                <span className="text-[8px] text-gray-500">
                  {msg.timestamp.toLocaleTimeString()}
                </span>
              </div>
              <div className="text-[9px] text-gray-300">{msg.content}</div>
              <div className="flex items-center gap-1 mt-1">
                <span className={`text-[8px] ${msg.delivered ? 'text-green-400' : 'text-orange-400'}`}>
                  {msg.delivered ? '✓ Delivered' : '⏳ Pending'}
                </span>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Toggle */}
      {messages.length > 10 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className="w-full text-[9px] text-gray-400 hover:text-white py-1 border border-white/10 rounded"
        >
          {showAll ? 'Show Less' : `Show All (${messages.length})`}
        </button>
      )}

      {/* Selected Vehicle Messages */}
      {selectedVehicle && (
        <div className="mt-3 pt-2 border-t border-white/10">
          <div className="text-[9px] text-gray-400 mb-1">Filtering by:</div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-cyan-400 font-bold">{selectedVehicle}</span>
            <button
              onClick={() => {/* Clear filter */}}
              className="text-[8px] text-gray-500 hover:text-white"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Message Type Legend */}
      <div className="mt-3 pt-2 border-t border-white/10">
        <div className="text-[8px] text-gray-500 mb-1">Message Types:</div>
        <div className="grid grid-cols-2 gap-1 text-[8px]">
          <div className="flex items-center gap-1">
            <AlertTriangle className="w-2 h-2 text-red-400" />
            <span className="text-gray-400">Alert</span>
          </div>
          <div className="flex items-center gap-1">
            <Navigation className="w-2 h-2 text-orange-400" />
            <span className="text-gray-400">Request</span>
          </div>
          <div className="flex items-center gap-1">
            <Zap className="w-2 h-2 text-green-400" />
            <span className="text-gray-400">Response</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageSquare className="w-2 h-2 text-cyan-400" />
            <span className="text-gray-400">Position</span>
          </div>
        </div>
      </div>
    </div>
  );
}
