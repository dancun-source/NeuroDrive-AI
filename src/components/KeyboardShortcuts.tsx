import { useEffect } from 'react';

interface KeyboardShortcutsProps {
  onToggleSimulation: () => void;
  onReset: () => void;
  onStep: () => void;
  onSpeedChange: (speed: number) => void;
  onShowHelp: () => void;
  isRunning: boolean;
}

export function useKeyboardShortcuts({
  onToggleSimulation,
  onReset,
  onStep,
  onSpeedChange,
  onShowHelp,
  isRunning,
}: KeyboardShortcutsProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      switch (e.key.toLowerCase()) {
        case ' ':
          e.preventDefault();
          onToggleSimulation();
          break;
        case 'r':
          if (!e.metaKey && !e.ctrlKey) {
            onReset();
          }
          break;
        case 's':
          if (!e.metaKey && !e.ctrlKey && !isRunning) {
            onStep();
          }
          break;
        case '1':
          onSpeedChange(1);
          break;
        case '2':
          onSpeedChange(2);
          break;
        case '5':
          onSpeedChange(5);
          break;
        case '0':
          onSpeedChange(10);
          break;
        case '?':
        case 'h':
          onShowHelp();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onToggleSimulation, onReset, onStep, onSpeedChange, onShowHelp, isRunning]);
}

export function KeyboardShortcutsHelp() {
  const shortcuts = [
    { key: 'Space', action: 'Play/Pause simulation' },
    { key: 'S', action: 'Step forward (when paused)' },
    { key: 'R', action: 'Reset simulation' },
    { key: '1/2/5/0', action: 'Set speed (1x/2x/5x/10x)' },
    { key: 'H or ?', action: 'Show this help' },
  ];

  return (
    <div className="glass-card p-4">
      <h3 className="font-orbitron text-sm font-semibold mb-3 text-cyan-400">
        Keyboard Shortcuts
      </h3>
      <div className="space-y-2">
        {shortcuts.map(({ key, action }) => (
          <div key={key} className="flex items-center gap-3 text-sm">
            <kbd className="px-2 py-1 bg-black/50 border border-gray-600 rounded text-xs font-mono text-cyan-400">
              {key}
            </kbd>
            <span className="text-gray-400">{action}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
