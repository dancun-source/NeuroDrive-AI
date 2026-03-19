import { useState, useEffect } from 'react';

interface LoadingProps {
  onComplete: () => void;
}

export function Loading({ onComplete }: LoadingProps) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('Initializing AI Core...');

  useEffect(() => {
    const statuses = [
      'Initializing AI Core...',
      'Loading Vehicle Fleet...',
      'Calibrating Negotiation Engine...',
      'Connecting Traffic Sensors...',
      'Optimizing Fuel Algorithms...',
      'Starting Self-Learning Module...',
      'System Ready!',
    ];

    const interval = setInterval(() => {
      setProgress(prev => {
        const next = prev + Math.random() * 15 + 5;
        const idx = Math.min(Math.floor(next / 15), statuses.length - 1);
        setStatus(statuses[idx]);
        
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 500);
          return 100;
        }
        return next;
      });
    }, 300);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-[#0a0a1a] flex flex-col items-center justify-center z-50">
      {/* Animated Logo */}
      <div className="relative mb-8">
        <svg className="w-24 h-24 animate-pulse" viewBox="0 0 100 100" fill="none">
          <defs>
            <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
          {/* Neural network nodes */}
          <circle cx="50" cy="50" r="8" fill="url(#logoGrad)" />
          <circle cx="25" cy="30" r="5" fill="url(#logoGrad)" opacity="0.8" />
          <circle cx="75" cy="30" r="5" fill="url(#logoGrad)" opacity="0.8" />
          <circle cx="25" cy="70" r="5" fill="url(#logoGrad)" opacity="0.8" />
          <circle cx="75" cy="70" r="5" fill="url(#logoGrad)" opacity="0.8" />
          <circle cx="50" cy="20" r="4" fill="url(#logoGrad)" opacity="0.6" />
          <circle cx="50" cy="80" r="4" fill="url(#logoGrad)" opacity="0.6" />
          {/* Connection lines */}
          <line x1="50" y1="50" x2="25" y2="30" stroke="url(#logoGrad)" strokeWidth="2" opacity="0.5" />
          <line x1="50" y1="50" x2="75" y2="30" stroke="url(#logoGrad)" strokeWidth="2" opacity="0.5" />
          <line x1="50" y1="50" x2="25" y2="70" stroke="url(#logoGrad)" strokeWidth="2" opacity="0.5" />
          <line x1="50" y1="50" x2="75" y2="70" stroke="url(#logoGrad)" strokeWidth="2" opacity="0.5" />
          <line x1="50" y1="50" x2="50" y2="20" stroke="url(#logoGrad)" strokeWidth="2" opacity="0.5" />
          <line x1="50" y1="50" x2="50" y2="80" stroke="url(#logoGrad)" strokeWidth="2" opacity="0.5" />
          {/* Vehicle shape */}
          <path d="M35 45 L40 38 L60 38 L65 45 L68 45 L68 55 L32 55 L32 45 Z" fill="white" opacity="0.9" />
          <circle cx="38" cy="55" r="3" fill="white" />
          <circle cx="62" cy="55" r="3" fill="white" />
        </svg>
        <div className="absolute -inset-2 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-600 opacity-50 blur-xl animate-pulse" />
      </div>

      {/* Title */}
      <h1 className="font-orbitron text-2xl font-bold mb-2 bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
        NeuroDrive AI
      </h1>
      <p className="text-gray-400 text-sm mb-8">Initializing Neural Networks</p>

      {/* Progress Bar */}
      <div className="w-80 h-2 bg-gray-800 rounded-full overflow-hidden mb-4">
        <div
          className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Status */}
      <div className="text-cyan-400 text-sm font-mono">
        {status}
      </div>

      {/* Loading Dots */}
      <div className="flex gap-2 mt-6">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-cyan-400"
            style={{
              animation: 'pulse 1s ease-in-out infinite',
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
