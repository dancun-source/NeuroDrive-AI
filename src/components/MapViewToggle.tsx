import { Map, Layers, Satellite, Grid3X3 } from 'lucide-react';

type MapView = 'standard' | 'satellite' | 'hybrid' | 'grid';

interface MapViewToggleProps {
  onViewChange: (view: MapView) => void;
  currentView: MapView;
}

const MAP_VIEWS: { id: MapView; label: string; icon: React.ReactNode; description: string }[] = [
  {
    id: 'standard',
    label: 'Standard',
    icon: <Map className="w-4 h-4" />,
    description: 'Clean top-down view',
  },
  {
    id: 'satellite',
    label: 'Satellite',
    icon: <Satellite className="w-4 h-4" />,
    description: 'Aerial imagery style',
  },
  {
    id: 'hybrid',
    label: 'Hybrid',
    icon: <Layers className="w-4 h-4" />,
    description: 'Map with details',
  },
  {
    id: 'grid',
    label: 'Grid',
    icon: <Grid3X3 className="w-4 h-4" />,
    description: 'Minimal grid view',
  },
];

export function MapViewToggle({ onViewChange, currentView }: MapViewToggleProps) {
  return (
    <div className="glass-card p-3">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-orbitron text-xs font-semibold text-gray-400 flex items-center gap-2">
          <Layers className="w-4 h-4 text-teal-400" />
          MAP VIEW
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {MAP_VIEWS.map(view => (
          <button
            key={view.id}
            onClick={() => onViewChange(view.id)}
            className={`p-3 rounded-lg flex flex-col items-center gap-2 transition-all ${
              currentView === view.id
                ? 'bg-teal-500/30 text-teal-400 border border-teal-500/50'
                : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            {view.icon}
            <div className="text-center">
              <div className="text-xs font-medium">{view.label}</div>
              <div className="text-[9px] text-gray-500">{view.description}</div>
            </div>
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2 text-[10px] text-gray-500">
        <span>Current: <span className="text-teal-400">{currentView}</span></span>
      </div>
    </div>
  );
}

export function useMapView(view: MapView) {
  const getStyles = () => {
    switch (view) {
      case 'standard':
        return {
          mapBackground: 'linear-gradient(180deg, #2d5a27 0%, #3d6b35 50%, #2d5a27 100%)',
          roadColor: '#505050',
          buildingColor: '#d4c4a8',
          grassColor: '#4a7a40',
        };
      case 'satellite':
        return {
          mapBackground: 'linear-gradient(180deg, #1a3a1a 0%, #2a4a2a 50%, #1a3a1a 100%)',
          roadColor: '#404040',
          buildingColor: '#8a7a6a',
          grassColor: '#2a5a2a',
        };
      case 'hybrid':
        return {
          mapBackground: 'linear-gradient(180deg, #3a5a37 0%, #4a6a47 50%, #3a5a37 100%)',
          roadColor: '#606060',
          buildingColor: '#c4b498',
          grassColor: '#5a8a50',
        };
      case 'grid':
        return {
          mapBackground: '#1a1a2e',
          roadColor: '#3a3a5e',
          buildingColor: '#2a2a4e',
          grassColor: '#0a0a1e',
        };
      default:
        return {
          mapBackground: '#2d5a27',
          roadColor: '#505050',
          buildingColor: '#d4c4a8',
          grassColor: '#4a7a40',
        };
    }
  };

  return getStyles();
}
