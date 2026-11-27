import React from 'react';
import { Home, Leaf, Activity, Layers, BarChart3 } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
}) => {
  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'classifier', label: 'Leaf Classifier', icon: Leaf },
    { id: 'benchmark', label: 'Model Benchmark', icon: Layers },
    { id: 'simulator', label: 'Convergence', icon: Activity },
    { id: 'analytics', label: 'Validation Metrics', icon: BarChart3 },
  ];

  return (
    <header className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 px-3 sm:px-4 lg:px-6 py-2.5 sm:py-3">
      <div className="max-w-[1600px] mx-auto flex items-center justify-center">
        {/* Navigation Tabs */}
        <nav className="flex items-center space-x-1 bg-slate-900/90 p-1 sm:p-1.5 rounded-xl border border-slate-800 overflow-x-auto no-scrollbar w-full sm:w-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center justify-center space-x-1.5 sm:space-x-2 px-3 py-2 sm:py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-emerald-500 text-slate-950 shadow-md font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
