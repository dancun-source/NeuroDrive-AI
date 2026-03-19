import { FleetStats } from '../types';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface ComparisonPanelProps {
  stats: FleetStats;
}

export function ComparisonPanel({ stats }: ComparisonPanelProps) {
  // Simulated "without AI" baseline values
  const withoutAI = {
    accidentsPrevented: 0,
    fuelSaved: 0,
    delayReduction: 0,
    efficiency: 45,
  };

  const withAI = {
    accidentsPrevented: stats.accidentsPrevented,
    fuelSaved: stats.fuelSavedPercentage,
    delayReduction: stats.delayReduction,
    efficiency: stats.fleetEfficiencyScore,
  };

  const metrics = [
    {
      label: 'Accidents Prevented',
      withoutAI: withoutAI.accidentsPrevented,
      withAI: withAI.accidentsPrevented,
      unit: '',
      higherBetter: true,
    },
    {
      label: 'Fuel Efficiency',
      withoutAI: withoutAI.fuelSaved,
      withAI: withAI.fuelSaved,
      unit: '%',
      higherBetter: true,
    },
    {
      label: 'Delay Reduction',
      withoutAI: withoutAI.delayReduction,
      withAI: withAI.delayReduction,
      unit: '%',
      higherBetter: true,
    },
    {
      label: 'Fleet Efficiency',
      withoutAI: withoutAI.efficiency,
      withAI: withAI.efficiency,
      unit: '/100',
      higherBetter: true,
    },
  ];

  return (
    <div className="glass-card p-4 h-full">
      <h3 className="font-orbitron text-sm font-semibold mb-4 text-center">
        AI Impact Comparison
      </h3>
      
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="text-center">
          <div className="text-xs text-gray-400 mb-1">Without AI</div>
          <div className="w-4 h-4 rounded-full bg-red-500/50 mx-auto" />
        </div>
        <div className="text-center">
          <div className="text-xs text-gray-400 mb-1">With AI</div>
          <div className="w-4 h-4 rounded-full bg-green-500 mx-auto animate-pulse" />
        </div>
      </div>

      <div className="space-y-3">
        {metrics.map((metric, index) => {
          const improvement = metric.withAI - metric.withoutAI;
          const percentImprovement = metric.withoutAI > 0 
            ? ((metric.withAI - metric.withoutAI) / metric.withoutAI * 100)
            : metric.withAI > 0 ? 100 : 0;
          
          const isImproved = metric.higherBetter 
            ? improvement > 0 
            : improvement < 0;

          return (
            <div key={index} className="bg-black/30 rounded-lg p-3">
              <div className="text-xs text-gray-400 mb-2">{metric.label}</div>
              <div className="flex items-center justify-between">
                <div className="text-center flex-1">
                  <div className="text-lg font-bold text-red-400/70">
                    {metric.withoutAI.toFixed(1)}{metric.unit}
                  </div>
                </div>
                <div className="px-3">
                  {isImproved ? (
                    <TrendingUp className="w-5 h-5 text-green-400" />
                  ) : improvement === 0 ? (
                    <Minus className="w-5 h-5 text-gray-400" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-red-400" />
                  )}
                </div>
                <div className="text-center flex-1">
                  <div className="text-lg font-bold text-green-400">
                    {metric.withAI.toFixed(1)}{metric.unit}
                  </div>
                </div>
              </div>
              {isImproved && (
                <div className="text-center mt-1">
                  <span className="text-[10px] text-green-400 bg-green-500/20 px-2 py-0.5 rounded">
                    +{percentImprovement.toFixed(0)}% improvement
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
