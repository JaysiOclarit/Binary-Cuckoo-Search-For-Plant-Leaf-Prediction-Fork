import React, { useState, useEffect } from 'react';
import { BarChart3, Trophy, Download, CheckCircle2, Percent, Layers, Shield } from 'lucide-react';
import { AnalyticsMetric } from '../types';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

interface ThesisAnalyticsProps {
  onFetchAnalytics: () => Promise<AnalyticsMetric[]>;
}

export const ThesisAnalytics: React.FC<ThesisAnalyticsProps> = ({ onFetchAnalytics }) => {
  const [metrics, setMetrics] = useState<AnalyticsMetric[]>([]);

  useEffect(() => {
    onFetchAnalytics().then(setMetrics).catch(console.error);
  }, []);

  const chartData = [
    {
      dataset: 'Swedish',
      GBCS: metrics.find((m) => m.dataset === 'Swedish' && m.algorithm.includes('GBCS'))?.accuracy || 97.04,
      BCS: metrics.find((m) => m.dataset === 'Swedish' && m.algorithm.includes('BCS') && !m.algorithm.includes('GBCS'))?.accuracy || 96.30,
    },
    {
      dataset: 'Flavia',
      GBCS: metrics.find((m) => m.dataset === 'Flavia' && m.algorithm.includes('GBCS'))?.accuracy || 97.90,
      BCS: metrics.find((m) => m.dataset === 'Flavia' && m.algorithm.includes('BCS') && !m.algorithm.includes('GBCS'))?.accuracy || 97.81,
    },
    {
      dataset: 'Philippine',
      GBCS: metrics.find((m) => m.dataset === 'Philippine' && m.algorithm.includes('GBCS'))?.accuracy || 97.92,
      BCS: metrics.find((m) => m.dataset === 'Philippine' && m.algorithm.includes('BCS') && !m.algorithm.includes('GBCS'))?.accuracy || 97.69,
    },
  ];

  const exportSummaryPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400 shrink-0" />
            <span>Cross-Validation Performance</span>
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Empirical 10-fold validation metrics across the Swedish, Flavia, and Philippine datasets.
          </p>
        </div>

        <button
          onClick={exportSummaryPDF}
          className="flex items-center justify-center space-x-2 px-4 py-2.5 sm:py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-all w-full sm:w-auto sm:self-start shadow cursor-pointer"
        >
          <Download className="w-4 h-4" />
          <span>Export Report</span>
        </button>
      </div>

      {/* Bar Chart: Accuracy Benchmark */}
      <div className="glass-card rounded-2xl p-4 sm:p-6 border border-slate-800">
        <h3 className="text-sm font-bold text-white mb-2 flex items-center space-x-2">
          <Trophy className="w-4 h-4 text-emerald-400" />
          <span>Accuracy by Dataset (%)</span>
        </h3>
        <p className="text-xs text-slate-400 mb-4 sm:mb-6">
          Comparative classification accuracy across evaluated benchmark datasets.
        </p>

        <div className="h-60 sm:h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 5, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="dataset" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} domain={[95, 98.5]} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: 8, fontSize: 12 }} formatter={(val: any) => [`${Number(val).toFixed(2)}%`, 'Accuracy']} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              <Bar dataKey="GBCS" name="Proposed GBCS" fill="#10b981" radius={[6, 6, 0, 0]} />
              <Bar dataKey="BCS" name="Baseline BCS" fill="#475569" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Metrics Table */}
      <div className="glass-card rounded-2xl p-4 sm:p-6 border border-slate-800">
        <div className="flex items-center justify-between gap-2 mb-3 sm:mb-4">
          <h3 className="text-sm font-bold text-slate-200 flex items-center space-x-2">
            <Shield className="w-4 h-4 text-teal-400 shrink-0" />
            <span>Dataset Evaluation Summary</span>
          </h3>
          <span className="text-[10px] text-slate-500 sm:hidden">Swipe &rarr;</span>
        </div>

        <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-xs text-slate-300">
          <thead className="bg-slate-900/80 text-slate-400 uppercase font-semibold border-b border-slate-800">
            <tr>
              <th className="p-2.5 sm:p-3">Dataset</th>
              <th className="p-2.5 sm:p-3">Algorithm</th>
              <th className="p-2.5 sm:p-3">Accuracy</th>
              <th className="p-2.5 sm:p-3">Precision</th>
              <th className="p-2.5 sm:p-3">Recall</th>
              <th className="p-2.5 sm:p-3">F1-Score</th>
              <th className="p-2.5 sm:p-3">Selected Features</th>
              <th className="p-2.5 sm:p-3">Reduction Ratio</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono">
            {metrics.map((m, idx) => (
              <tr key={idx} className={m.algorithm.includes('GBCS') ? 'bg-emerald-500/5 font-semibold text-white' : 'hover:bg-slate-900/40'}>
                <td className="p-2.5 sm:p-3 font-sans">{m.dataset}</td>
                <td className="p-2.5 sm:p-3 font-sans">
                  <span className={`px-2 py-0.5 rounded text-[10px] whitespace-nowrap ${m.algorithm.includes('GBCS') ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'}`}>
                    {m.algorithm}
                  </span>
                </td>
                <td className="p-2.5 sm:p-3 text-emerald-400 font-bold">{m.accuracy}%</td>
                <td className="p-2.5 sm:p-3">{m.precision}%</td>
                <td className="p-2.5 sm:p-3">{m.recall}%</td>
                <td className="p-2.5 sm:p-3">{m.f1}%</td>
                <td className="p-2.5 sm:p-3">{m.featuresSelected}</td>
                <td className="p-2.5 sm:p-3 text-teal-300">{m.reductionRatio}%</td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
};
