import React from 'react';
import {
  ArrowRight,
  BarChart3,
  Cpu,
  Dna,
  FileText,
  GitBranch,
  Layers,
  Leaf,
  Sparkles,
  Target,
  Activity,
} from 'lucide-react';

interface HomePageProps {
  onNavigate: (tab: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const datasets = [
    {
      name: 'Swedish Leaf',
      meta: '15 Species · 1,125 Images',
      accent: 'text-emerald-400',
    },
    {
      name: 'Flavia Leaf',
      meta: '32 Species · 1,907 Images',
      accent: 'text-teal-400',
    },
    {
      name: 'Philippine Leaf',
      meta: '40 Species · 4,971 Images',
      accent: 'text-emerald-300',
    },
  ];

  const pipelineSteps = [
    {
      icon: Cpu,
      title: 'Inception-V3 Feature Extraction',
      subtitle: 'Extracts 2,048 deep visual descriptors with automatic dataset routing',
    },
    {
      icon: Dna,
      title: 'Genetic Operators (Crossover & Mutation)',
      subtitle: 'Prevents premature stagnation by recombining high-fitness feature masks',
    },
    {
      icon: GitBranch,
      title: 'Correlation-Aware Fitness Function',
      subtitle: 'Jointly rewards accuracy, dimensionality reduction, and low feature redundancy',
    },
    {
      icon: Layers,
      title: 'Bagging FM Ensemble Classification',
      subtitle: '10-member Factorization Machines ensemble built with Oracle Tribuo',
    },
  ];

  const researchHighlights = [
    {
      icon: Target,
      metric: '97.92%',
      label: 'Peak GBCS Accuracy',
      detail: 'Achieved on the 40-class Philippine dataset, outperforming Baseline BCS across Swedish (97.04%), Flavia (97.90%), and Philippine (97.92%).',
    },
    {
      icon: Sparkles,
      metric: '~33.7%',
      label: 'Redundant Features Pruned',
      detail: 'Filters 2,048 raw CNN features down to ~1,350 distinct, low-correlation traits while retaining discriminative leaf morphology.',
    },
    {
      icon: Activity,
      metric: '87 Species',
      label: 'Multi-Dataset Evaluation',
      detail: 'Unified inference across Swedish, Flavia, and Philippine collections with automatic dataset identification and local Philippine plant naming.',
    },
  ];

  return (
    <div className="space-y-12 pb-6">
      {/* Hero Section */}
      <section className="relative pt-6 sm:pt-10 pb-2 text-center max-w-4xl mx-auto">
        {/* Affiliation Pill */}
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-xs font-medium text-emerald-300 mb-6">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>University of Mindanao</span>
          <span className="text-slate-500">&middot;</span>
          <span className="text-slate-300">Thesis Research</span>
        </div>

        {/* Main Title */}
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.15]">
          Optimizing Cuckoo Search
          <span className="block text-gradient-emerald py-1">
            with Genetic Operators &amp; Correlation-Aware Fitness
          </span>
          for Plant Leaf Classification
        </h1>

        {/* Concise Intro Subtitle */}
        <p className="mt-5 text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
          An empirical study and live classification platform comparing Baseline Binary Cuckoo
          Search (BCS) against Proposed Genetic Binary Cuckoo Search (GBCS) on high-dimensional
          botanical leaf embeddings.
        </p>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          <button
            onClick={() => onNavigate('classifier')}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 font-bold text-sm hover:opacity-95 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
          >
            <span>Classify Plant Leaf</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => onNavigate('benchmark')}
            className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-slate-900/80 hover:bg-slate-800/90 text-slate-200 font-semibold text-sm border border-slate-700/80 transition-all cursor-pointer"
          >
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            <span>Explore Model Benchmark</span>
          </button>
        </div>
      </section>

      {/* Evaluated Datasets Strip */}
      <section className="border-y border-slate-800/80 py-6">
        <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6">
          <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 shrink-0">
            Evaluated Datasets
          </span>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {datasets.map((ds) => (
              <div
                key={ds.name}
                className="flex items-center space-x-2.5 px-4 py-2.5 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-colors"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                  <Leaf className={`w-3.5 h-3.5 ${ds.accent}`} />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-white leading-tight">{ds.name}</div>
                  <div className="text-[11px] text-slate-400 leading-tight mt-0.5">{ds.meta}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Two-Column Study Introduction & Architecture Overview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: About the Study */}
        <div className="lg:col-span-7 space-y-5 lg:pr-4">
          <div className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            About the Study
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white leading-snug">
            Solving Feature Redundancy &amp; Premature Convergence in Leaf Recognition
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed">
            Deep convolutional networks such as <strong className="text-white">Inception-V3</strong>{' '}
            extract 2,048 numerical features per leaf image, capturing fine venation, margin, and
            shape cues. However, high-dimensional embeddings often contain redundant, strongly
            correlated features that inflate model complexity and weaken generalization.
          </p>

          <p className="text-sm text-slate-300 leading-relaxed">
            Standard Binary Cuckoo Search (BCS) relies solely on Lévy flights and random nest
            replacement, which can stagnate early in local optima. This research introduces{' '}
            <strong className="text-white">Genetic Binary Cuckoo Search (GBCS)</strong> — combining{' '}
            <em className="text-slate-200">Uniform Crossover</em> and{' '}
            <em className="text-slate-200">Bit-Flip Mutation</em> with a{' '}
            <em className="text-slate-200">Correlation-Aware Multi-Objective Fitness Function</em>{' '}
            to preserve accurate, non-overlapping visual features across diverse plant species.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-5 text-xs font-semibold">
            <a
              href="/Thesis_Document.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center space-x-1.5 text-emerald-400 hover:text-emerald-300 border-b border-emerald-500/40 pb-0.5 transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>View Thesis Document</span>
            </a>
            <button
              onClick={() => onNavigate('simulator')}
              className="inline-flex items-center space-x-1.5 text-slate-300 hover:text-white border-b border-slate-700 pb-0.5 transition-colors cursor-pointer"
            >
              <span>Inspect Convergence Dynamics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onNavigate('analytics')}
              className="inline-flex items-center space-x-1.5 text-slate-300 hover:text-white border-b border-slate-700 pb-0.5 transition-colors cursor-pointer"
            >
              <span>View K-Fold Validation Metrics</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Methodology Overview Panel */}
        <div className="lg:col-span-5">
          <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
            <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
              Methodology Overview
            </div>

            <div className="space-y-3">
              {pipelineSteps.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800/90 flex items-start space-x-3"
                  >
                    <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-emerald-400 shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-white leading-snug">
                        {step.title}
                      </div>
                      <div className="text-xs text-slate-400 leading-relaxed mt-0.5">
                        {step.subtitle}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Research Highlights Cards */}
      <section className="space-y-4">
        <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
          Key Research Highlights
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {researchHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="glass-card rounded-2xl p-5 border border-slate-800 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-extrabold font-mono text-emerald-400">
                    {item.metric}
                  </span>
                  <div className="p-2 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-300">
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-sm font-bold text-white">{item.label}</div>
                <p className="text-xs text-slate-400 leading-relaxed">{item.detail}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
