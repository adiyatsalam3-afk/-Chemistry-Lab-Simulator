import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGameStore, Substance } from '../store/gameStore';
import { commonChemicals } from '../data/chemicals';
import { ArrowLeft, Search, Atom, Info, Sparkles, X, Loader2 } from 'lucide-react';

export default function ElementsDatabase() {
  const { setView, settings } = useGameStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubstance, setSelectedSubstance] = useState<Omit<Substance, 'id'> | null>(null);
  const [aiInfo, setAiInfo] = useState<string | null>(null);
  const [isAskingAi, setIsAskingAi] = useState(false);

  const filteredChemicals = useMemo(() => {
    if (!searchQuery.trim()) return commonChemicals;
    const q = searchQuery.toLowerCase();
    return commonChemicals.filter(c => 
      c.name.toLowerCase().includes(q) || 
      c.symbol.toLowerCase() === q || 
      c.formula.toLowerCase() === q ||
      c.type.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const handleAskAi = async (substance: Omit<Substance, 'id'>) => {
    if (isAskingAi) return;
    setIsAskingAi(true);
    setAiInfo(null);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Tell me detailed scientific information, fun facts, and real-world uses about ${substance.name} (${substance.formula}). Keep it educational, engaging, and in a few concise paragraphs.`,
          history: []
        }),
      });
      const data = await res.json();
      setAiInfo(data.text);
    } catch (err) {
      setAiInfo("Failed to retrieve information from the database.");
    } finally {
      setIsAskingAi(false);
    }
  };

  const closeDetails = () => {
    setSelectedSubstance(null);
    setAiInfo(null);
    setIsAskingAi(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col relative overflow-hidden">
      
      {/* Background Animated Particles */}
      {settings?.animation !== 'off' && (
        <div className="fixed inset-0 z-0 pointer-events-none opacity-40">
          {[...Array(settings?.animation === 'hyper' ? 25 : 15)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-blue-500/10 blur-3xl"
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
                duration: Math.random() * 10 + 20,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'linear'
              }}
              style={{
                width: Math.random() * 300 + 100,
                height: Math.random() * 300 + 100,
              }}
            />
          ))}
        </div>
      )}

      <header className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <button 
          onClick={() => setView('menu')}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          BACK
        </button>
        <div className="flex items-center gap-2 font-bold tracking-widest">
          <Atom className="w-6 h-6 text-blue-400" />
          ELEMENTS DATABASE
        </div>
        <div className="w-24 text-right text-slate-400 font-mono text-sm">
          {filteredChemicals.length} ENTRIES
        </div>
      </header>

      <div className="max-w-6xl w-full mx-auto p-4 md:p-8 flex-1 flex flex-col gap-6 relative">
        <div className="relative max-w-xl mx-auto w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search elements or compounds (e.g., Hydrogen, H2O)..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-2xl pl-12 pr-4 py-4 text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all shadow-lg"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredChemicals.map((sub, idx) => (
            <motion.div
              key={sub.name + idx}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.02, y: -2 }}
              onClick={() => setSelectedSubstance(sub)}
              className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 cursor-pointer hover:border-slate-600 hover:bg-slate-800/60 transition-all group relative overflow-hidden flex flex-col"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-white/5 to-transparent rounded-bl-full pointer-events-none" />
              
              <div className="flex items-start justify-between mb-4">
                <div 
                  className={`h-14 min-w-[3.5rem] px-2 rounded-xl flex items-center justify-center font-bold border border-white/10 shadow-inner ${sub.symbol.length > 4 ? 'text-sm' : sub.symbol.length > 2 ? 'text-lg' : 'text-2xl'}`}
                  style={{ backgroundColor: `${sub.color}40`, color: sub.color }}
                >
                  {sub.symbol}
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">{sub.type}</div>
                  <div className="text-xs font-mono text-slate-400 mt-1">{sub.standardState}</div>
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-white mb-1 group-hover:text-blue-400 transition-colors break-words">{sub.name}</h3>
              <p className="text-sm font-mono text-slate-400 break-words mb-3">{sub.formula}</p>
              
              {sub.description && (
                <p className="text-xs text-slate-500 line-clamp-2 mt-auto border-t border-slate-800 pt-3">
                  {sub.description}
                </p>
              )}
            </motion.div>
          ))}
        </div>

        {filteredChemicals.length === 0 && (
          <div className="text-center text-slate-500 py-12">
            No entries found matching "{searchQuery}"
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedSubstance && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-slate-950/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-full"
            >
              <div className="p-6 md:p-8 flex items-start justify-between border-b border-slate-800 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-white/5 to-transparent rounded-bl-full pointer-events-none" style={{ backgroundImage: `linear-gradient(to bottom left, ${selectedSubstance.color}30, transparent)` }} />
                
                <div className="flex items-center gap-6 relative z-10 w-full min-w-0">
                  <div 
                    className={`h-20 min-w-[5rem] px-2 rounded-2xl flex items-center justify-center font-bold border border-white/20 shadow-lg shrink-0 ${selectedSubstance.symbol.length > 4 ? 'text-xl' : selectedSubstance.symbol.length > 2 ? 'text-2xl' : 'text-4xl'}`}
                    style={{ backgroundColor: `${selectedSubstance.color}40`, color: selectedSubstance.color }}
                  >
                    {selectedSubstance.symbol}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-3xl font-bold text-white mb-2 break-words leading-tight">{selectedSubstance.name}</h2>
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3 py-1 bg-slate-800 rounded-lg text-sm font-mono text-slate-300 border border-slate-700 break-words">Formula: {selectedSubstance.formula}</span>
                      <span className="px-3 py-1 bg-slate-800 rounded-lg text-sm font-mono text-slate-300 border border-slate-700">Type: {selectedSubstance.type}</span>
                      <span className="px-3 py-1 bg-slate-800 rounded-lg text-sm font-mono text-slate-300 border border-slate-700">State: {selectedSubstance.standardState}</span>
                    </div>
                  </div>
                </div>
                
                <button onClick={closeDetails} className="p-2 bg-slate-800 hover:bg-slate-700 rounded-full transition-colors relative z-10 shrink-0 self-start ml-4">
                  <X className="w-6 h-6 text-slate-300" />
                </button>
              </div>
              
              <div className="p-6 md:p-8 overflow-y-auto">
                {selectedSubstance.description && (
                  <div className="mb-8 p-5 bg-blue-950/20 border border-blue-900/30 rounded-2xl">
                    <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider mb-2">Overview</h3>
                    <p className="text-slate-200 leading-relaxed text-lg">{selectedSubstance.description}</p>
                  </div>
                )}

                {!aiInfo && !isAskingAi && (
                  <div className="flex flex-col items-center justify-center py-4 text-center">
                    <Info className="w-8 h-8 text-slate-600 mb-3" />
                    <p className="text-slate-400 mb-5 max-w-sm text-sm">
                      Want to learn even more? Ask the AI Assistant for detailed history, fun facts, and real-world applications.
                    </p>
                    <button 
                      onClick={() => handleAskAi(selectedSubstance)}
                      className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center gap-2 transition-colors shadow-lg shadow-blue-900/50"
                    >
                      <Sparkles className="w-5 h-5" />
                      ASK AI FOR DETAILS
                    </button>
                  </div>
                )}

                {isAskingAi && (
                  <div className="flex flex-col items-center justify-center py-12 text-center text-blue-400">
                    <Loader2 className="w-10 h-10 animate-spin mb-4" />
                    <p className="font-bold tracking-widest animate-pulse">ANALYZING DATABASES...</p>
                  </div>
                )}

                {aiInfo && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="prose prose-invert prose-blue max-w-none"
                  >
                    <div className="flex items-center gap-2 text-blue-400 font-bold mb-4 border-b border-slate-800 pb-2">
                      <Sparkles className="w-5 h-5" />
                      AI ANALYSIS COMPLETE
                    </div>
                    {/* Render basic text with spacing */}
                    {aiInfo.split('\n').map((paragraph, i) => (
                      paragraph.trim() && <p key={i} className="mb-4 text-slate-300 leading-relaxed">{paragraph}</p>
                    ))}
                  </motion.div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
