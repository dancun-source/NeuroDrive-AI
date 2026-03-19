import { useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement,
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';
import { RoadSegment } from '../types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ArcElement
);

interface TrafficChartProps {
  segments: RoadSegment[];
}

export function TrafficChart({ segments }: TrafficChartProps) {
  const chartRef = useRef<ChartJS<'line'>>(null);

  const labels = segments.slice(0, 10).map((_, i) => `Seg ${i + 1}`);
  
  const data = {
    labels,
    datasets: [
      {
        label: 'Current Congestion',
        data: segments.slice(0, 10).map(s => s.congestionLevel),
        borderColor: '#00f0ff',
        backgroundColor: 'rgba(0, 240, 255, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#00f0ff',
      },
      {
        label: 'Average Speed',
        data: segments.slice(0, 10).map(s => s.avgSpeed),
        borderColor: '#00ff88',
        backgroundColor: 'rgba(0, 255, 136, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#00ff88',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#a0a0c0',
          font: { size: 10 },
          boxWidth: 12,
        },
      },
      tooltip: {
        backgroundColor: 'rgba(10, 10, 26, 0.9)',
        borderColor: '#00f0ff',
        borderWidth: 1,
        titleColor: '#fff',
        bodyColor: '#a0a0c0',
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#a0a0c0', font: { size: 9 } },
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#a0a0c0', font: { size: 9 } },
        min: 0,
        max: 100,
      },
    },
  };

  return (
    <div className="glass-card p-4 h-full">
      <h3 className="font-orbitron text-sm font-semibold mb-3 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-cyan-400" />
        Traffic Analysis
      </h3>
      <div className="h-[calc(100%-40px)]">
        <Line ref={chartRef} data={data} options={options} />
      </div>
    </div>
  );
}

interface LearningChartProps {
  learningData: { predicted: number; actual: number }[];
  iterations: number;
}

export function LearningChart({ learningData, iterations }: LearningChartProps) {
  const recentData = learningData.slice(-20);
  
  // Calculate accuracy improvement
  const calculateAccuracy = (data: typeof learningData) => {
    if (data.length === 0) return 0;
    const errors = data.map(d => Math.abs(d.predicted - d.actual));
    const avgError = errors.reduce((a, b) => a + b, 0) / errors.length;
    return Math.max(0, 100 - avgError * 2);
  };

  const accuracy = calculateAccuracy(recentData);

  const data = {
    labels: recentData.map((_, i) => `${i + 1}`),
    datasets: [
      {
        label: 'Predicted',
        data: recentData.map(d => d.predicted),
        borderColor: '#7b61ff',
        backgroundColor: 'rgba(123, 97, 255, 0.2)',
        fill: false,
        tension: 0.3,
        pointRadius: 2,
      },
      {
        label: 'Actual',
        data: recentData.map(d => d.actual),
        borderColor: '#00ff88',
        backgroundColor: 'rgba(0, 255, 136, 0.2)',
        fill: false,
        tension: 0.3,
        pointRadius: 2,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#a0a0c0',
          font: { size: 10 },
          boxWidth: 12,
        },
      },
    },
    scales: {
      x: {
        display: false,
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#a0a0c0', font: { size: 9 } },
      },
    },
  };

  return (
    <div className="glass-card p-4 h-full">
      <h3 className="font-orbitron text-sm font-semibold mb-2 flex items-center justify-between">
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-purple-400" />
          AI Learning
        </span>
        <span className="text-xs text-purple-400">
          {accuracy.toFixed(1)}% accuracy
        </span>
      </h3>
      <div className="h-[calc(100%-60px)]">
        <Line data={data} options={options} />
      </div>
      <div className="text-[10px] text-gray-500 text-center mt-1">
        {iterations} learning iterations completed
      </div>
    </div>
  );
}

interface FuelGaugesProps {
  vehicles: { id: string; name: string; fuelLevel: number }[];
}

export function FuelGauges({ vehicles }: FuelGaugesProps) {
  return (
    <div className="glass-card p-4 h-full">
      <h3 className="font-orbitron text-sm font-semibold mb-3 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-orange-400" />
        Fleet Fuel Levels
      </h3>
      <div className="grid grid-cols-4 gap-3 h-[calc(100%-40px)]">
        {vehicles.slice(0, 8).map(vehicle => (
          <FuelGauge key={vehicle.id} vehicle={vehicle} />
        ))}
      </div>
    </div>
  );
}

function FuelGauge({ vehicle }: { vehicle: { id: string; name: string; fuelLevel: number } }) {
  const getColor = () => {
    if (vehicle.fuelLevel > 50) return '#00ff88';
    if (vehicle.fuelLevel > 20) return '#ffaa00';
    return '#ff3355';
  };

  const data = {
    datasets: [
      {
        data: [vehicle.fuelLevel, 100 - vehicle.fuelLevel],
        backgroundColor: [getColor(), 'rgba(255, 255, 255, 0.1)'],
        borderWidth: 0,
        cutout: '75%',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: false },
    },
  };

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative w-full aspect-square max-h-16">
        <Doughnut data={data} options={options} />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-bold" style={{ color: getColor() }}>
            {vehicle.fuelLevel.toFixed(0)}%
          </span>
        </div>
      </div>
      <span className="text-[10px] text-gray-400 mt-1 text-center truncate w-full">
        {vehicle.id}
      </span>
    </div>
  );
}
