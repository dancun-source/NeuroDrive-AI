import { useState } from 'react';
import { Keyboard, X } from 'lucide-react';

interface Shortcut {
  keys: string[];
  description: string;
  category: string;
}

const shortcuts: Shortcut[] = [
  { keys: ['Space'], description: 'Start/Pause simulation', category: 'Simulation' },
  { keys: ['R'], description: 'Reset simulation', category: 'Simulation' },
  { keys: ['+'], description: 'Increase simulation speed', category: 'Simulation' },
  { keys: ['-'], description: 'Decrease simulation speed', category: 'Simulation' },
  { keys: ['ArrowUp'], description: 'Zoom in', category: 'Map' },
  { keys: ['ArrowDown'], description: 'Zoom out', category: 'Map' },
  { keys: ['ArrowLeft'], description: 'Rotate map left', category: 'Map' },
  { keys: ['ArrowRight'], description: 'Rotate map right', category: 'Map' },
  { keys: ['W'], description: 'Move map up', category: 'Map' },
  { keys: ['S'], description: 'Move map down', category: 'Map' },
  { keys: ['A'], description: 'Move map left', category: 'Map' },
  { keys: ['D'], description: 'Move map right', category: 'Map' },
  { keys: ['Escape'], description: 'Deselect vehicle', category: 'Selection' },
  { keys: ['C'], description: 'Toggle AI Console', category: 'Panels' },
  { keys: ['L'], description: 'Toggle Leaderboard', category: 'Panels' },
  { keys: ['V'], description: 'Toggle Voice Over', category: 'Panels' },
  { keys: ['M'], description: 'Toggle Map View', category: 'Panels' },
  { keys: ['N'], description: 'Toggle Day/Night', category: 'Panels' },
  { keys: ['P'], description: 'Toggle Phone Bridge', category: 'Panels' },
  { keys: ['I'], description: 'Toggle IoT Panel', category: 'Panels' },
  { keys: ['H'], description: 'Show this help', category: 'Help' },
  { keys: ['1-7'], description: 'Load scenario', category: 'Scenarios' },
  { keys: ['Tab'], description: 'Cycle through vehicles', category: 'Selection' },
  { keys: ['Delete'], description: 'Remove selected vehicle', category: 'Selection' },
];

export function KeyboardShortcutsHelp() {
  const [showHelp, setShowHelp] = useState(false);

  const categories = [...new Set(shortcuts.map(s => s.category))];

  if (!showHelp) {
    return (
      <button
        onClick={() => setShowHelp(true)}
        className="fixed bottom-4 left-4 z-50 p-3 rounded-full bg-indigo-500/80 hover:bg-indigo-500 text-white shadow-lg transition-all"
        title="Keyboard Shortcuts"
      >
        <Keyboard className="w-5 h-5" />
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="glass-card w-[500px] max-h-[80vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <h3 className="font-orbitron text-sm font-semibold text-indigo-400 flex items-center gap-2">
            <Keyboard className="w-4 h-4" />
            KEYBOARD SHORTCUTS
          </h3>
          <button onClick={() => setShowHelp(false)} className="text-gray-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-4">
          {categories.map(category => (
            <div key={category} className="mb-4">
              <div className="text-[10px] text-gray-500 mb-2 font-semibold uppercase">{category}</div>
              <div className="space-y-1">
                {shortcuts
                  .filter(s => s.category === category)
                  .map((shortcut, idx) => (
                    <div key={idx} className="flex items-center justify-between py-1">
                      <span className="text-xs text-gray-300">{shortcut.description}</span>
                      <div className="flex items-center gap-1">
                        {shortcut.keys.map((key, i) => (
                          <kbd key={i} className="px-2 py-1 bg-black/40 border border-white/20 rounded text-[10px] font-mono text-gray-300">
                            {key}
                          </kbd>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>

        <div className="p-3 border-t border-white/10 text-center">
          <span className="text-[10px] text-gray-500">Press </span>
          <kbd className="px-1.5 py-0.5 bg-black/40 border border-white/20 rounded text-[10px] font-mono text-gray-400">H</kbd>
          <span className="text-[10px] text-gray-500"> to toggle this panel</span>
        </div>
      </div>
    </div>
  );
}
