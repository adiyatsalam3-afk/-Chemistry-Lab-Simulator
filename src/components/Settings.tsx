import { motion } from 'motion/react';
import { useGameStore } from '../store/gameStore';
import { ArrowLeft, Monitor, Sparkles, Zap } from 'lucide-react';

export default function Settings() {
  const { setView, settings, updateSettings } = useGameStore();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col relative overflow-hidden">
      {/* Dynamic Background based on settings */}
      {settings.animation !== 'off' && (
        <div className="absolute inset-0 z-0 pointer-events-none opacity-20">
          {[...Array(settings.animation === 'hyper' ? 20 : 10)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-slate-500/20 blur-3xl"
              initial={{
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                scale: Math.random() * 0.5 + 0.5,
              }}
              animate={{
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                scale: Math.random() * 1.5 + 0.5,
              }}
              transition={{
                duration: Math.random() * 10 + 10,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'linear'
              }}
              style={{
                width: Math.random() * 200 + 100,
                height: Math.random() * 200 + 100,
              }}
            />
          ))}
        </div>
      )}

      <header className="p-4 border-b border-slate-800 flex items-center bg-slate-900/50 backdrop-blur-md relative z-10">
        <button 
          onClick={() => setView('menu')}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          BACK
        </button>
        <div className="mx-auto flex items-center gap-2 font-bold tracking-widest uppercase">
          SYSTEM SETTINGS
        </div>
        <div className="w-16" />
      </header>

      <div className="max-w-3xl w-full mx-auto p-6 md:p-8 flex-1 relative z-10">
        
        <div className="space-y-8">
          
          {/* Graphics Quality */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl">
                <Monitor className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Graphics Quality</h3>
                <p className="text-sm text-slate-400">Controls rendering detail and visual fidelity.</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              {['low', 'medium'].map((opt) => (
                <button
                  key={opt}
                  onClick={() => updateSettings({ graphics: opt as 'low' | 'medium' })}
                  className={`p-4 rounded-xl border transition-all text-center uppercase tracking-wider font-bold ${
                    settings.graphics === opt 
                      ? 'bg-blue-600/20 border-blue-500 text-blue-400 shadow-[0_0_20px_rgba(59,130,246,0.15)]' 
                      : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800 hover:border-slate-600'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Animation */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-500/10 text-purple-400 rounded-xl">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Animation</h3>
                <p className="text-sm text-slate-400">Controls particle effects and transitions.</p>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-2 md:gap-4">
              {['off', 'normal', 'hyper'].map((opt) => (
                <button
                  key={opt}
                  onClick={() => updateSettings({ animation: opt as 'off' | 'normal' | 'hyper' })}
                  className={`py-3 px-2 md:p-4 rounded-xl border transition-all text-center uppercase tracking-wide md:tracking-wider text-xs md:text-base font-bold truncate ${
                    settings.animation === opt 
                      ? 'bg-purple-600/20 border-purple-500 text-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.15)]' 
                      : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800 hover:border-slate-600'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* App Performance */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">App Performance</h3>
                <p className="text-sm text-slate-400">Adjust simulation engine calculation speed.</p>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-2 md:gap-4">
              {['low', 'normal', 'hyper'].map((opt) => (
                <button
                  key={opt}
                  onClick={() => updateSettings({ performance: opt as 'low' | 'normal' | 'hyper' })}
                  className={`py-3 px-2 md:p-4 rounded-xl border transition-all text-center uppercase tracking-wide md:tracking-wider text-xs md:text-base font-bold truncate ${
                    settings.performance === opt 
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.15)]' 
                      : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800 hover:border-slate-600'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
