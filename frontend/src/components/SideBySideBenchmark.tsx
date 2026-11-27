import React from 'react';
import {
  Layers,
  Activity,
  ShieldCheck,
  Sliders,
  Compass,
  Database,
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Tooltip,
} from 'recharts';

interface SideBySideBenchmarkProps {
  selectedDataset: string;
}

interface DatasetSummary {
  key: string;
  label: string;
  speciesCount: number;
  samples: string;
  gbcsFeatures: number;
  gbcsRemovedPct: number;
  bcsFeatures: number;
  bcsRemovedPct: number;
  overlappingPairs: number;
}

const DATASET_PROFILES: Record<string, DatasetSummary> = {
  swedish: {
    key: 'swedish',
    label: 'Swedish Leaf',
    speciesCount: 15,
    samples: '1,125',
    gbcsFeatures: 1369,
    gbcsRemovedPct: 33.15,
    bcsFeatures: 1038,
    bcsRemovedPct: 49.32,
    overlappingPairs: 66,
  },
  flavia: {
    key: 'flavia',
    label: 'Flavia Leaf',
    speciesCount: 32,
    samples: '1,907',
    gbcsFeatures: 1349,
    gbcsRemovedPct: 34.13,
    bcsFeatures: 1018,
    bcsRemovedPct: 50.29,
    overlappingPairs: 148,
  },
  philippine: {
    key: 'philippine',
    label: 'Philippine Leaf',
    speciesCount: 40,
    samples: '4,971',
    gbcsFeatures: 1353,
    gbcsRemovedPct: 33.94,
    bcsFeatures: 1042,
    bcsRemovedPct: 49.12,
    overlappingPairs: 21,
  },
};

export const SideBySideBenchmark: React.FC<SideBySideBenchmarkProps> = ({
  selectedDataset,
}) => {
  const radarData = [
    { category: 'Feature Group 1', GBCS: 88.0, BCS: 62.0 },
    { category: 'Feature Group 2', GBCS: 94.0, BCS: 70.0 },
    { category: 'Feature Group 3', GBCS: 90.0, BCS: 75.0 },
    { category: 'Feature Group 4', GBCS: 85.0, BCS: 55.0 },
    { category: 'Feature Group 5', GBCS: 92.0, BCS: 68.0 },
    { category: 'Feature Group 6', GBCS: 89.0, BCS: 60.0 },
  ];

  const dsKey = selectedDataset.toLowerCase().includes('flavia')
    ? 'flavia'
    : selectedDataset.toLowerCase().includes('philippine')
      ? 'philippine'
      : 'swedish';
  const profile = DATASET_PROFILES[dsKey];
  const allProfiles = Object.values(DATASET_PROFILES);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center space-x-2">
          <Layers className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400 shrink-0" />
          <span>Model Comparison</span>
        </h2>
        <p className="text-slate-400 text-xs sm:text-sm mt-1">
          A simple look at how Proposed GBCS and Baseline BCS select leaf features and differ in approach.
        </p>
      </div>

      {/* Top 4 Quick Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="glass-card rounded-2xl p-3.5 sm:p-4 border border-slate-800">
          <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-400 leading-tight">
            Dataset Size ({profile.label})
          </div>
          <div className="text-lg sm:text-2xl font-extrabold text-white font-mono mt-1">
            {profile.samples}{' '}
            <span className="text-[11px] sm:text-xs font-sans font-normal text-slate-400">photos</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Across {profile.speciesCount} plant types
          </div>
        </div>

        <div className="glass-card rounded-2xl p-3.5 sm:p-4 border border-slate-800">
          <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-emerald-400 leading-tight">
            Proposed GBCS
          </div>
          <div className="text-lg sm:text-2xl font-extrabold text-white font-mono mt-1">
            {profile.gbcsFeatures.toLocaleString()}{' '}
            <span className="text-[11px] sm:text-xs font-sans font-normal text-slate-400">of 2,048</span>
          </div>
          <div className="text-[11px] text-teal-400 mt-1">
            Features kept ({profile.gbcsRemovedPct.toFixed(1)}% removed)
          </div>
        </div>

        <div className="glass-card rounded-2xl p-3.5 sm:p-4 border border-slate-800">
          <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-300 leading-tight">
            Baseline BCS
          </div>
          <div className="text-lg sm:text-2xl font-extrabold text-slate-200 font-mono mt-1">
            {profile.bcsFeatures.toLocaleString()}{' '}
            <span className="text-[11px] sm:text-xs font-sans font-normal text-slate-400">of 2,048</span>
          </div>
          <div className="text-[11px] text-amber-400 mt-1">
            Features kept ({profile.bcsRemovedPct.toFixed(1)}% removed)
          </div>
        </div>

        <div className="glass-card rounded-2xl p-3.5 sm:p-4 border border-slate-800">
          <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-400 leading-tight">
            Overlapping Features
          </div>
          <div className="text-lg sm:text-2xl font-extrabold text-white font-mono mt-1">
            {profile.overlappingPairs}{' '}
            <span className="text-[11px] sm:text-xs font-sans font-normal text-slate-400">pairs</span>
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Similar traits found in {profile.label}
          </div>
        </div>
      </div>

      {/* Main Comparison Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
        {/* Left: Plain-English Model Explanation */}
        <div className="lg:col-span-6 glass-card rounded-2xl p-4 sm:p-6 border border-slate-800 flex flex-col justify-between space-y-5">
          <div className="space-y-5">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white flex items-center space-x-2">
                <Sliders className="w-4 h-4 text-emerald-400" />
                <span>How Each Model Works</span>
              </h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Every leaf photo starts with <strong className="text-slate-200">2,048 visual features</strong> (such as shape, edges, texture, and vein patterns). Both models narrow these down before identifying the plant.
              </p>
            </div>

            {/* Features Kept Bars */}
            <div className="space-y-4 p-3.5 sm:p-4 rounded-xl bg-slate-950/60 border border-slate-800">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs mb-1.5">
                  <span className="font-bold text-emerald-400 flex items-center space-x-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Proposed GBCS</span>
                  </span>
                  <span className="text-slate-200">
                    <strong>{profile.gbcsFeatures.toLocaleString()}</strong> of 2,048 kept{' '}
                    <span className="text-teal-400">({profile.gbcsRemovedPct.toFixed(1)}% removed)</span>
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                    style={{ width: `${(profile.gbcsFeatures / 2048) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs mb-1.5">
                  <span className="font-bold text-slate-300 flex items-center space-x-1.5">
                    <Activity className="w-3.5 h-3.5" />
                    <span>Baseline BCS</span>
                  </span>
                  <span className="text-slate-200">
                    <strong>{profile.bcsFeatures.toLocaleString()}</strong> of 2,048 kept{' '}
                    <span className="text-amber-400">({profile.bcsRemovedPct.toFixed(1)}% removed)</span>
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-500 rounded-full transition-all duration-500"
                    style={{ width: `${(profile.bcsFeatures / 2048) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Friendly Side-by-Side Differences Table */}
            <div className="rounded-xl border border-slate-800 overflow-x-auto">
              <table className="w-full min-w-[420px] text-left text-xs">
                <thead className="bg-slate-900/90 text-slate-400 text-[10px] uppercase tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-2.5">What Changes</th>
                    <th className="p-2.5 text-emerald-400">Proposed GBCS</th>
                    <th className="p-2.5 text-slate-300">Baseline BCS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70 text-slate-300 bg-slate-950/40">
                  <tr>
                    <td className="p-2.5 font-semibold text-slate-400">Search Method</td>
                    <td className="p-2.5">Cuckoo Search</td>
                    <td className="p-2.5">Cuckoo Search</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold text-slate-400">How It Improves</td>
                    <td className="p-2.5 text-emerald-300">Mixes &amp; refines best features</td>
                    <td className="p-2.5 text-slate-400">Random replacement only</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold text-slate-400">Duplicate Traits</td>
                    <td className="p-2.5 text-emerald-300">Avoids similar/duplicate features</td>
                    <td className="p-2.5 text-slate-400">Does not check for duplicates</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-semibold text-slate-400">Main Goal</td>
                    <td className="p-2.5 text-emerald-300">Accuracy + fewer, distinct features</td>
                    <td className="p-2.5 text-slate-400">Accuracy + fewer features</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Features Kept by Group Radar Chart */}
        <div className="lg:col-span-6 glass-card rounded-2xl p-4 sm:p-6 border border-slate-800 flex flex-col justify-between">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-white flex items-center space-x-2">
              <Compass className="w-4 h-4 text-emerald-400" />
              <span>Features Kept by Group</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1 mb-4">
              Percentage of features kept across 6 visual trait groups during model training.
            </p>
          </div>

          <div className="h-64 sm:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="category" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" />
                <Radar
                  name="Proposed GBCS"
                  dataKey="GBCS"
                  stroke="#10b981"
                  fill="#10b981"
                  fillOpacity={0.4}
                />
                <Radar
                  name="Baseline BCS"
                  dataKey="BCS"
                  stroke="#64748b"
                  fill="#64748b"
                  fillOpacity={0.2}
                />
                <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                <Tooltip
                  formatter={(value, name) => [`${value ?? 0}% kept`, String(name ?? '')]}
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Summary Across All 3 Leaf Datasets */}
      <div className="glass-card rounded-2xl p-4 sm:p-6 border border-slate-800">
        <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
            <Database className="w-4 h-4 text-teal-400 shrink-0" />
            <span>Summary Across All 3 Leaf Datasets</span>
          </h3>
          <span className="text-[10px] text-slate-500 sm:hidden">Swipe &rarr;</span>
        </div>

        <div className="overflow-x-auto">
        <table className="w-full min-w-[600px] text-left text-xs text-slate-300">
          <thead className="bg-slate-900/80 text-slate-400 uppercase font-semibold border-b border-slate-800 text-[10px] tracking-wider">
            <tr>
              <th className="p-3">Dataset</th>
              <th className="p-3">Leaf Photos</th>
              <th className="p-3">Plant Types</th>
              <th className="p-3">Overlapping Pairs</th>
              <th className="p-3 text-emerald-400">Kept by Proposed GBCS</th>
              <th className="p-3">Kept by Baseline BCS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {allProfiles.map((row) => {
              const isSelected = row.key === dsKey;
              return (
                <tr
                  key={row.key}
                  className={
                    isSelected
                      ? 'bg-emerald-500/5 text-white'
                      : 'hover:bg-slate-900/40'
                  }
                >
                  <td className="p-3 font-semibold">
                    {row.label}
                    {isSelected && (
                      <span className="ml-2 text-[9px] uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Selected
                      </span>
                    )}
                  </td>
                  <td className="p-3 font-mono">{row.samples}</td>
                  <td className="p-3 font-mono">{row.speciesCount}</td>
                  <td className="p-3 font-mono">{row.overlappingPairs} pairs</td>
                  <td className="p-3 text-emerald-400 font-semibold font-mono">
                    {row.gbcsFeatures.toLocaleString()} / 2,048{' '}
                    <span className="font-sans font-normal text-slate-400">
                      ({row.gbcsRemovedPct.toFixed(1)}% removed)
                    </span>
                  </td>
                  <td className="p-3 text-slate-200 font-mono">
                    {row.bcsFeatures.toLocaleString()} / 2,048{' '}
                    <span className="font-sans font-normal text-slate-400">
                      ({row.bcsRemovedPct.toFixed(1)}% removed)
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
};
