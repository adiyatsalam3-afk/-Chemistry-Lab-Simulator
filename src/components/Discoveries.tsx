import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { useGameStore } from '../store/gameStore';
import { ArrowLeft, BookOpen, FlaskConical, Thermometer, Trophy, Search } from 'lucide-react';

export default function Discoveries() {
  const { setView, discoveries, score } = useGameStore();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDiscoveries = useMemo(() => {
    if (!searchQuery.trim()) return discoveries;
    const query = searchQuery.toLowerCase();
    return discoveries.filter(d => 
      d.result.resultFormula?.toLowerCase().includes(query) ||
      d.result.whatHappened?.toLowerCase().includes(query) ||
      d.substances.some(s => s.name.toLowerCase().includes(query) || s.formula.toLowerCase().includes(query))
    );
  }, [discoveries, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col">
      <header className="flex items-center justify-between p-4 bg-slate-900 border-b border-slate-800">
        <button 
          onClick={() => setView('menu')}
          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-semibold">Back</span>
        </button>
        <div className="text-xl font-bold font-mono tracking-widest text-purple-400 flex items-center gap-2">
          <BookOpen className="w-6 h-6" />
          DISCOVERIES
        </div>
        <div className="w-auto flex items-center gap-4 text-sm font-bold font-mono">
          <div className="flex items-center gap-1 text-yellow-400">
            <Trophy className="w-4 h-4" />
            SCORE: {score}
          </div>
          <div className="text-slate-400">
            {discoveries.length} / 2.5k
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-5xl w-full mx-auto p-6 md:p-8 flex flex-col h-full overflow-hidden">
        <div className="mb-6 relative shrink-0">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search experiments, formulas, or substances..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-2xl pl-12 pr-4 py-4 text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all shadow-inner"
          />
        </div>
        
        <div className="flex-1 overflow-y-auto pr-2 pb-8">
          {filteredDiscoveries.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center opacity-50 mt-12">
              <BookOpen className="w-24 h-24 mb-6 text-slate-700" />
              <h2 className="text-2xl font-bold text-slate-400 mb-2">No Discoveries Found</h2>
              <p className="text-slate-500 max-w-md">
                {searchQuery ? "No experiments match your search query." : "Go to the Laboratory and start mixing elements and compounds to fill your discovery book!"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredDiscoveries.map((disc, i) => (
                <motion.div
                  key={disc.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col gap-4 shadow-lg hover:border-purple-500/50 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-white mb-1">
                        {disc.result.resultFormula || 'Unknown Reaction'}
                      </h3>
                      <div className="text-xs font-mono text-purple-400 bg-purple-900/20 px-2 py-1 rounded inline-block">
                        {disc.result.resultState}
                      </div>
                    </div>
                    <div className="text-slate-500 text-xs">
                      {new Date(disc.result.timestamp).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-xl border border-slate-800">
                    <div className="text-xs text-slate-500 uppercase tracking-wider mb-2 font-bold">Ingredients</div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {disc.substances.map((sub, idx) => (
                        <span key={`${sub.id}-${idx}`} className="bg-slate-800 px-2 py-1 rounded-md text-sm flex items-center gap-2">
                          <span>{sub.formula}</span>
                        </span>
                      ))}
                    </div>

                    <div className="text-xs text-slate-500 uppercase tracking-wider mb-2 font-bold">Conditions</div>
                    <div className="flex gap-4 text-sm text-slate-300">
                      <span className="flex items-center gap-1"><Thermometer className="w-4 h-4 text-red-400"/> {disc.conditions.temperature}°C</span>
                      {disc.conditions.tools.length > 0 && (
                        <span className="flex items-center gap-1"><FlaskConical className="w-4 h-4 text-blue-400"/> {disc.conditions.tools.join(', ')}</span>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-slate-300 leading-relaxed bg-slate-800/50 p-3 rounded-lg border border-slate-700/50">
                      {disc.result.whyDidItHappen}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
