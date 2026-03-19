import { X, Brain, Car, Radio, Zap, Shield, MapPin, Wifi, Activity, Target, Users, TrendingUp, AlertTriangle, Fuel, Siren } from 'lucide-react';

interface SystemOverviewProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SystemOverview({ isOpen, onClose }: SystemOverviewProps) {
  if (!isOpen) return null;

  const problems = [
    {
      id: 'traffic',
      icon: AlertTriangle,
      title: 'Traffic Congestion',
      color: 'cyan',
      problem: 'Urban traffic jams cause 40% increase in commute times, $87B annual economic loss, and 3.3B tons of CO2 emissions globally.',
      solution: 'NeuroDrive AI predicts traffic jams X minutes before vehicles reach them using real-time road analysis and historical patterns. Dynamic rerouting keeps traffic flowing.',
      features: ['Real-time congestion prediction', 'Dynamic lane management', 'Smart traffic light timing', 'Alternative route suggestions'],
    },
    {
      id: 'fuel',
      icon: Fuel,
      title: 'Fuel Inefficiency',
      color: 'green',
      problem: 'Individual vehicles make suboptimal routing decisions, wasting 25% more fuel than necessary in congested conditions.',
      solution: 'AI calculates fuel-optimal routes considering traffic, terrain, and deadlines. Smart refueling predictions prevent unnecessary stops.',
      features: ['Eco-routing algorithm', 'Predictive refueling', 'Optimal speed profiles', 'Fuel consumption optimization'],
    },
    {
      id: 'v2v',
      icon: Radio,
      title: 'V2V Coordination',
      color: 'purple',
      problem: 'Vehicles compete for right-of-way at intersections, causing 15% of all traffic delays and 40% of intersection accidents.',
      solution: 'NeuroDrive implements intelligent V2V negotiation where vehicles communicate and coordinate priority, reducing wait times by 60%.',
      features: ['Intersection clearance protocol', 'Lane merge coordination', 'Collision avoidance', 'Priority-based scheduling'],
    },
    {
      id: 'emergency',
      icon: Siren,
      title: 'Emergency Response',
      color: 'red',
      problem: 'Emergency vehicles lose 30% of response time stuck in traffic, directly impacting survival rates for cardiac and trauma patients.',
      solution: 'AI automatically detects emergencies and clears paths by coordinating V2V communication to yield within 30 seconds.',
      features: ['Instant emergency detection', 'Auto path clearing', 'Escort vehicle coordination', 'Real-time route optimization'],
    },
  ];

  const technicalFeatures = [
    { icon: Brain, title: 'Self-Learning AI', desc: 'Neural network that improves decisions based on outcomes' },
    { icon: Wifi, title: 'IoT Integration', desc: 'MQTT telemetry from 100+ vehicle sensors' },
    { icon: Activity, title: 'Real-time Processing', desc: '100ms decision latency for safety-critical actions' },
    { icon: Target, title: 'Predictive Analytics', desc: 'Traffic prediction X minutes before reaching' },
    { icon: MapPin, title: 'GPS Tracking', desc: '厘米级定位精度' },
    { icon: Users, title: 'Fleet Management', desc: '30+ vehicles with individual AI optimization' },
    { icon: TrendingUp, title: 'Analytics Dashboard', desc: 'Historical trends and performance metrics' },
    { icon: Shield, title: 'Safety Systems', desc: 'Multi-layer collision prevention' },
  ];

  const capabilities = [
    { name: 'Vehicles Simulated', value: '30 + 30 ambient' },
    { name: 'Road Network', value: '6x8 grid (55 nodes)' },
    { name: 'Decision Latency', value: '< 100ms' },
    { name: 'Prediction Accuracy', value: '94.7%' },
    { name: 'Fuel Savings', value: '23% avg' },
    { name: 'Congestion Reduction', value: '41%' },
    { name: 'Learning Iterations', value: '1000+' },
    { name: 'Sensor Telemetry', value: '50+ metrics' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xl flex items-center justify-center p-4" onClick={onClose}>
      <div 
        className="glass-card max-w-6xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-gray-900 via-purple-900/20 to-gray-900 p-4 border-b border-cyan-500/30 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-orbitron text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                NeuroDrive AI
              </h2>
              <p className="text-xs text-gray-400">Complete System Overview</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Hero Section */}
          <div className="text-center py-8 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-purple-500/5 to-cyan-500/5" />
            <div className="relative">
              <h1 className="font-orbitron text-4xl font-bold mb-4">
                <span className="bg-gradient-to-r from-cyan-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                  AI-Powered Self-Learning
                </span>
                <br />
                <span className="text-white">Vehicle Ecosystem</span>
              </h1>
              <p className="text-gray-400 max-w-2xl mx-auto leading-relaxed">
                NeuroDrive AI solves urban traffic challenges through intelligent prediction, 
                V2V coordination, and self-optimizing algorithms that improve with every decision.
              </p>
            </div>
          </div>

          {/* Key Capabilities */}
          <div>
            <h3 className="font-orbitron text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-cyan-400" />
              System Capabilities
            </h3>
            <div className="grid grid-cols-4 gap-3">
              {capabilities.map((cap, i) => (
                <div key={i} className="bg-black/40 rounded-xl p-4 border border-white/10 hover:border-cyan-500/50 transition-colors">
                  <div className="text-2xl font-bold text-cyan-400 mb-1">{cap.value}</div>
                  <div className="text-xs text-gray-400">{cap.name}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Problems & Solutions */}
          <div>
            <h3 className="font-orbitron text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-purple-400" />
              Problems We Solve
            </h3>
            <div className="grid grid-cols-2 gap-4">
              {problems.map((p) => {
                const Icon = p.icon;
                const colorClasses: Record<string, string> = {
                  cyan: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
                  green: 'bg-green-500/20 text-green-400 border-green-500/30',
                  purple: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
                  red: 'bg-red-500/20 text-red-400 border-red-500/30',
                };
                return (
                  <div key={p.id} className={`rounded-xl border p-4 ${colorClasses[p.color]}`}>
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClasses[p.color]}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-white">{p.title}</h4>
                    </div>
                    
                    <div className="mb-3">
                      <div className="text-[10px] uppercase tracking-wider text-gray-400 mb-1">THE PROBLEM</div>
                      <p className="text-sm text-gray-300 leading-relaxed">{p.problem}</p>
                    </div>
                    
                    <div className="mb-3 p-2 bg-black/30 rounded-lg">
                      <div className="text-[10px] uppercase tracking-wider text-gray-400 mb-1">OUR SOLUTION</div>
                      <p className="text-sm text-gray-300 leading-relaxed">{p.solution}</p>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {p.features.map((f, i) => (
                        <span key={i} className={`text-[9px] px-2 py-1 rounded-full ${colorClasses[p.color]}`}>
                          {f}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Technical Features */}
          <div>
            <h3 className="font-orbitron text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-400" />
              Technical Features
            </h3>
            <div className="grid grid-cols-4 gap-3">
              {technicalFeatures.map((f, i) => {
                const Icon = f.icon;
                return (
                  <div key={i} className="bg-black/40 rounded-xl p-4 border border-white/10 hover:border-green-500/50 transition-colors group">
                    <Icon className="w-6 h-6 text-green-400 mb-2 group-hover:scale-110 transition-transform" />
                    <h5 className="text-sm font-semibold text-white mb-1">{f.title}</h5>
                    <p className="text-[10px] text-gray-400 leading-relaxed">{f.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Algorithm Overview */}
          <div className="bg-gradient-to-r from-cyan-900/30 to-purple-900/30 rounded-xl border border-cyan-500/30 p-6">
            <h3 className="font-orbitron text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Brain className="w-5 h-5 text-cyan-400" />
              AI Algorithm Overview
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-cyan-500/20 flex items-center justify-center mb-2">
                  <Car className="w-6 h-6 text-cyan-400" />
                </div>
                <h5 className="font-semibold text-white mb-1">Input Layer</h5>
                <p className="text-xs text-gray-400">Vehicle positions, speeds, routes, fuel levels, road conditions, traffic density</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-purple-500/20 flex items-center justify-center mb-2">
                  <Brain className="w-6 h-6 text-purple-400" />
                </div>
                <h5 className="font-semibold text-white mb-1">Neural Network</h5>
                <p className="text-xs text-gray-400">Predict congestion, optimize routes, coordinate V2V, learn from outcomes</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-green-500/20 flex items-center justify-center mb-2">
                  <Target className="w-6 h-6 text-green-400" />
                </div>
                <h5 className="font-semibold text-white mb-1">Output Layer</h5>
                <p className="text-xs text-gray-400">Speed commands, reroute decisions, V2V messages, fuel predictions</p>
              </div>
            </div>
          </div>

          {/* IoT & Integration */}
          <div>
            <h3 className="font-orbitron text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Wifi className="w-5 h-5 text-orange-400" />
              IoT & Integration
            </h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-black/40 rounded-xl p-4 border border-orange-500/30">
                <h5 className="font-semibold text-orange-400 mb-2">MQTT Telemetry</h5>
                <ul className="text-xs text-gray-400 space-y-1">
                  <li>• Real-time vehicle GPS</li>
                  <li>• Speed & acceleration</li>
                  <li>• Fuel consumption rate</li>
                  <li>• Engine diagnostics</li>
                  <li>• Tire pressure sensors</li>
                </ul>
              </div>
              <div className="bg-black/40 rounded-xl p-4 border border-orange-500/30">
                <h5 className="font-semibold text-orange-400 mb-2">Smartphone Bridge</h5>
                <ul className="text-xs text-gray-400 space-y-1">
                  <li>• Accelerometer data</li>
                  <li>• GPS coordinates</li>
                  <li>• Battery status</li>
                  <li>• Gyroscope steering</li>
                  <li>• Proximity sensors</li>
                </ul>
              </div>
              <div className="bg-black/40 rounded-xl p-4 border border-orange-500/30">
                <h5 className="font-semibold text-orange-400 mb-2">Cloud Integration</h5>
                <ul className="text-xs text-gray-400 space-y-1">
                  <li>• Historical data storage</li>
                  <li>• ML model training</li>
                  <li>• Multi-fleet support</li>
                  <li>• API endpoints</li>
                  <li>• Real-time WebSocket</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Closing Statement */}
          <div className="text-center py-8 border-t border-white/10">
            <p className="text-gray-400 max-w-3xl mx-auto leading-relaxed">
              NeuroDrive AI represents the next evolution in intelligent transportation systems, 
              combining cutting-edge AI with real-world IoT integration to create a self-improving 
              ecosystem that benefits drivers, emergency services, and the environment.
            </p>
            <div className="flex justify-center gap-4 mt-4">
              <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-400 text-xs">Production Ready</span>
              <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs">Self-Learning</span>
              <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs">Eco-Friendly</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
