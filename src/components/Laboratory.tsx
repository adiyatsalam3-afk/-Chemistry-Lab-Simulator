import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGameStore, Substance, ReactionResult } from '../store/gameStore';
import { commonChemicals } from '../data/chemicals';
import { ArrowLeft, Search, Thermometer, Zap, Droplets, Wind, Flame, RefreshCw, Plus, Minus, X, AlertTriangle, CheckCircle2, FlaskConical, Scale, Atom, Brain } from 'lucide-react';
import { AudioEngine } from '../utils/audio';

export default function Laboratory() {
  const { setView, tube, addChemicalToTube, updateChemicalQuantity, removeChemicalFromTube, clearTube, temperature, setTemperature, activeTools, toggleTool, addDiscovery, updateStats, settings } = useGameStore();
  
  const getSpecialStyle = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('acid')) return 'text-lime-400 font-serif italic tracking-wide drop-shadow-[0_0_8px_rgba(163,230,53,0.8)]';
    if (lower.includes('uranium') || lower.includes('plutonium') || lower.includes('radioactive') || lower.includes('nuclear')) return 'text-green-400 animate-pulse font-mono tracking-widest uppercase drop-shadow-[0_0_10px_rgba(74,222,128,1)]';
    return 'text-white';
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Substance[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeTab, setActiveTab] = useState<'chemicals' | 'beaker' | 'equipment'>('beaker');
  
  const [reaction, setReaction] = useState<ReactionResult | null>(null);
  const [isMixing, setIsMixing] = useState(false);
  const [mixAbortController, setMixAbortController] = useState<AbortController | null>(null);

  // Quantity Modal State
  const [quantityModal, setQuantityModal] = useState<{isOpen: boolean, substance: Substance | null, isNew: boolean}>({isOpen: false, substance: null, isNew: true});
  const [qAmount, setQAmount] = useState<string>('10');
  const [qUnit, setQUnit] = useState<string>('g');

  const openQuantityModal = (substance: Substance, isNew: boolean) => {
    setQAmount((substance.amount || (substance.standardState === 'Solid' ? 10 : 100)).toString());
    setQUnit(substance.unit || (substance.standardState === 'Solid' ? 'g' : 'mL'));
    setQuantityModal({ isOpen: true, substance, isNew });
  };

  const stopMixing = () => {
    if (mixAbortController) {
      mixAbortController.abort();
      setMixAbortController(null);
    }
    setIsMixing(false);
    useGameStore.getState().addNotification('Mixing stopped by user.', '🛑');
  };

  const confirmQuantity = () => {
    if (!quantityModal.substance) return;
    const parsedAmount = parseFloat(qAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      alert('Please enter a valid positive quantity.');
      return;
    }
    
    if (quantityModal.isNew) {
      if (tube.length >= 10) {
         useGameStore.getState().addNotification('Mix limit reached. Cannot add more than 10 substances.', '⚠️');
         setQuantityModal({ isOpen: false, substance: null, isNew: true });
         return;
      }
      addChemicalToTube({ ...quantityModal.substance, amount: parsedAmount, unit: qUnit });
      setSearchQuery('');
      setActiveTab('beaker');
      updateStats({ tubeElementAdded: true, quantitySystemUsed: true });
      AudioEngine.playPourSound();
    } else {
      updateChemicalQuantity(quantityModal.substance.id, parsedAmount, qUnit);
      updateStats({ quantitySystemUsed: true });
    }
    setQuantityModal({ isOpen: false, substance: null, isNew: true });
  };

  // Temperature physics simulation
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    
    if (activeTools.includes('burner') && isMixing) {
      interval = setInterval(() => {
        const currentTemp = useGameStore.getState().temperature;
        if (currentTemp < 1000) {
          setTemperature(Math.min(1000, currentTemp + 25));
        }
      }, 250);
    } else {
      // Natural cooling/heating back to room temp (20C)
      interval = setInterval(() => {
        const currentTemp = useGameStore.getState().temperature;
        if (currentTemp > 20) {
          setTemperature(Math.max(20, currentTemp - 5));
        } else if (currentTemp < 20) {
          setTemperature(Math.min(20, currentTemp + 2));
        }
      }, 500);
    }
    
    return () => clearInterval(interval);
  }, [activeTools, setTemperature, isMixing]);

  // Search logic
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    
    // update search stats
    updateStats((prev) => {
      const q = searchQuery.toLowerCase().trim();
      if (!prev.uniqueSubstancesSearched.includes(q) && q.length > 2) {
        return { 
          searchesPerformed: prev.searchesPerformed + 1,
          uniqueSubstancesSearched: [...prev.uniqueSubstancesSearched, q]
        };
      }
      return { searchesPerformed: prev.searchesPerformed + 1 };
    });
    
    // 1. Instant Local Search
    const q = searchQuery.toLowerCase();
    const localMatches = commonChemicals.filter(c => 
      c.name.toLowerCase().includes(q) || 
      c.symbol.toLowerCase() === q || 
      c.formula.toLowerCase() === q
    );
    
    // Convert to full substance format (would normally have an id but we add it on tube insert anyway)
    setSearchResults(localMatches as Substance[]);

    // 2. Debounced API Search (Only if local results are sparse)
    if (localMatches.length < 3) {
      const delay = setTimeout(async () => {
        setIsSearching(true);
        try {
          const res = await fetch('/api/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: searchQuery }),
          });
          const data = await res.json();
          if (data.found && data.substances) {
            // Merge results, avoiding duplicates
            const newSubs = data.substances.filter((remoteSub: any) => 
              !localMatches.some(localSub => localSub.name.toLowerCase() === remoteSub.name.toLowerCase())
            );
            setSearchResults(prev => [...prev, ...newSubs]);
          }
        } catch (err) {
          console.error(err);
        } finally {
          setIsSearching(false);
        }
      }, 800);
      return () => clearTimeout(delay);
    }
  }, [searchQuery]);

  const handleMix = async () => {
    if (tube.length === 0) return;
    setIsMixing(true);
    setReaction(null);
    
    const controller = new AbortController();
    setMixAbortController(controller);

    const getSimulationDelay = () => {
      switch (settings?.performance) {
        case 'hyper': return 500;
        case 'low': return 3000;
        default: return 1500;
      }
    };

    try {
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(resolve, getSimulationDelay());
        controller.signal.addEventListener('abort', () => {
          clearTimeout(timeout);
          reject(new DOMException('Aborted', 'AbortError'));
        });
      });

      const res = await fetch('/api/react', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          substances: tube,
          conditions: { temperature, tools: activeTools }
        }),
        signal: controller.signal
      });
      const data = await res.json();
      
      const newReaction: ReactionResult = {
        id: crypto.randomUUID(),
        ...data,
        timestamp: Date.now(),
        conditionsAtTimeOfReaction: { temperature, tools: [...activeTools] }
      };
      
      setReaction(newReaction);
      
      // Update stats based on reaction
      updateStats((prev) => {
        const statsToUpdate: any = {
          experimentsCompleted: prev.experimentsCompleted + 1,
          mixerUsed: prev.mixerUsed + 1
        };

        if (tube.length >= 2) statsToUpdate.mixedTwoSubstances = true;

        if (newReaction.isSignificantReaction) {
          statsToUpdate.successfulReactions = prev.successfulReactions + 1;
          statsToUpdate.reactionsExplanationsRead = prev.reactionsExplanationsRead + 1;
          if (newReaction.resultFormula && newReaction.resultFormula !== 'None') {
            if (!prev.reactionsDiscovered.includes(newReaction.resultFormula)) {
              statsToUpdate.reactionsDiscovered = [...prev.reactionsDiscovered, newReaction.resultFormula];
            }
          }
        } else {
          statsToUpdate.failedReactions = prev.failedReactions + 1;
        }

        if (newReaction.canOccur === false) {
           statsToUpdate.invalidCombinations = prev.invalidCombinations + 1;
        }
        
        tube.forEach(sub => {
          if (sub.type === 'Element' && !prev.elementsDiscovered.includes(sub.name)) {
            statsToUpdate.elementsDiscovered = [...(statsToUpdate.elementsDiscovered || prev.elementsDiscovered), sub.name];
          }
          if (sub.type === 'Compound' && !prev.compoundsDiscovered.includes(sub.name)) {
            statsToUpdate.compoundsDiscovered = [...(statsToUpdate.compoundsDiscovered || prev.compoundsDiscovered), sub.name];
          }
          if (sub.standardState === 'Solid' && !prev.solidsDiscovered.includes(sub.name)) {
            statsToUpdate.solidsDiscovered = [...(statsToUpdate.solidsDiscovered || prev.solidsDiscovered), sub.name];
          }
          if (sub.standardState === 'Liquid' && !prev.liquidsDiscovered.includes(sub.name)) {
            statsToUpdate.liquidsDiscovered = [...(statsToUpdate.liquidsDiscovered || prev.liquidsDiscovered), sub.name];
          }
          if (sub.standardState === 'Gas' && !prev.gasesDiscovered.includes(sub.name)) {
            statsToUpdate.gasesDiscovered = [...(statsToUpdate.gasesDiscovered || prev.gasesDiscovered), sub.name];
          }
        });

        return statsToUpdate;
      });

      if (newReaction.isSignificantReaction) {
        addDiscovery({
          id: newReaction.id,
          substances: [...tube],
          conditions: { temperature, tools: [...activeTools] },
          result: newReaction
        });
        
        // Count as a discovery unlocked
        updateStats((prev) => ({ discoveriesUnlocked: prev.discoveriesUnlocked + 1 }));
      }
      
      AudioEngine.playReactionSound(newReaction.isSignificantReaction);
      
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log('Mixing aborted by user');
      } else {
        console.error(err);
      }
    } finally {
      setIsMixing(false);
      setMixAbortController(null);
    }
  };

  const getIconForState = (state: string) => {
    switch (state) {
      case 'Solid': return <div className="text-slate-400 border border-slate-600 rounded bg-slate-800 p-0.5 md:p-1 w-[1em] h-[1em] flex items-center justify-center shrink-0 shadow-inner"><div className="w-1/2 h-1/2 bg-slate-400 rounded-sm"></div></div>;
      case 'Liquid': return <Droplets className="text-blue-400 shrink-0 w-[1em] h-[1em]" />;
      case 'Gas': return <Wind className="text-emerald-400 shrink-0 w-[1em] h-[1em]" />;
      case 'Aqueous': return <FlaskConical className="text-purple-400 shrink-0 w-[1em] h-[1em]" />;
      default: return <Atom className="text-slate-500 shrink-0 w-[1em] h-[1em]" />;
    }
  };
  
  const getStateNotation = (state: string) => {
    switch (state) {
      case 'Solid': return '(s)';
      case 'Liquid': return '(l)';
      case 'Gas': return '(g)';
      case 'Aqueous': return '(aq)';
      default: return '';
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between p-4 bg-slate-900 border-b border-slate-800">
        <button 
          onClick={() => setView('menu')}
          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-semibold">Back to Menu</span>
        </button>
        <div className="text-xl font-bold font-mono tracking-widest text-cyan-400">LABORATORY</div>
        <div className="w-24"></div> {/* Spacer for balance */}
      </header>

      {/* Mobile Tab Navigation */}
      <div className="lg:hidden flex border-b border-slate-800 bg-slate-950 shrink-0">
        <button onClick={() => setActiveTab('chemicals')} className={`flex-1 py-4 text-xs font-bold uppercase tracking-wider transition-colors ${activeTab === 'chemicals' ? 'text-cyan-400 border-b-2 border-cyan-400 bg-slate-900' : 'text-slate-500 hover:text-slate-300'}`}>
          Chemicals
        </button>
        <button onClick={() => setActiveTab('beaker')} className={`flex-1 py-4 text-xs font-bold uppercase tracking-wider transition-colors ${activeTab === 'beaker' ? 'text-cyan-400 border-b-2 border-cyan-400 bg-slate-900' : 'text-slate-500 hover:text-slate-300'}`}>
          Beaker {tube.length > 0 && <span className="ml-1 bg-cyan-600 text-white px-1.5 py-0.5 rounded-full text-[10px]">{tube.length}</span>}
        </button>
        <button onClick={() => setActiveTab('equipment')} className={`flex-1 py-4 text-xs font-bold uppercase tracking-wider transition-colors ${activeTab === 'equipment' ? 'text-cyan-400 border-b-2 border-cyan-400 bg-slate-900' : 'text-slate-500 hover:text-slate-300'}`}>
          Equipment
        </button>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        
        {/* Left Panel: Search & Results */}
        <div className={`${activeTab === 'chemicals' ? 'flex' : 'hidden'} lg:flex w-full lg:w-1/3 border-r border-slate-800 flex-col bg-slate-900/30 h-full`}>
          <div className="p-4 border-b border-slate-800">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search element, compound, formula..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {isSearching && (
              <div className="text-center text-slate-500 py-8 animate-pulse">Searching databases...</div>
            )}
            {!isSearching && searchResults.length === 0 && searchQuery && (
              <div className="text-center text-slate-500 py-8">No matching chemicals found.</div>
            )}
            
            <AnimatePresence>
              {searchResults.map((sub, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  key={i}
                  className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 hover:border-slate-600 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div 
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-2xl shadow-inner shrink-0"
                      style={{ backgroundColor: sub.color || '#334155' }}
                    >
                      {getIconForState(sub.standardState)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className={`font-bold break-words whitespace-normal leading-tight ${getSpecialStyle(sub.name)}`}>{sub.name}</h3>
                      <div className="flex items-center gap-2 text-sm text-slate-400 mt-1">
                        <span className="font-mono text-cyan-300 break-words">{sub.formula || sub.symbol}</span>
                        <span className="text-xs px-1.5 py-0.5 bg-slate-700 rounded-md shrink-0">
                          {sub.standardState} {getStateNotation(sub.standardState)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => openQuantityModal(sub, true)}
                    className="ml-3 shrink-0 px-3 py-2 bg-slate-700 hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1"
                  >
                    <span>⚖️ Quantity</span>
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Middle Panel: The Beaker & Environment */}
        <div className={`${activeTab === 'beaker' ? 'flex' : 'hidden'} lg:flex flex-1 flex-col relative bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black h-full`}>
          
          {/* Active Tools/Status Bar */}
          <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-10 pointer-events-none">
            <div className="flex gap-2">
              <div className="bg-slate-800/80 backdrop-blur-md px-4 py-2 rounded-lg border border-slate-700 flex items-center gap-2 pointer-events-auto">
                <Thermometer className={`w-5 h-5 ${temperature > 100 ? 'text-red-500' : temperature < 0 ? 'text-blue-500' : 'text-slate-300'}`} />
                <span className="font-mono text-sm font-bold text-white">{temperature}°C</span>
              </div>
            </div>
            
            <button 
              onClick={() => {
                clearTube();
                // We count emptying the tube without reacting as an "experiment without saving"
                if (tube.length > 0 && !reaction) {
                  updateStats((prev) => ({ experimentsWithoutSaving: prev.experimentsWithoutSaving + 1 }));
                }
              }}
              disabled={tube.length === 0}
              className="bg-slate-800/80 backdrop-blur-md px-3 py-2 rounded-lg border border-slate-700 hover:bg-red-900/50 hover:text-red-400 hover:border-red-900/50 transition-colors flex items-center gap-2 pointer-events-auto disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="text-sm font-semibold">Empty Tube</span>
            </button>
          </div>

          {/* The Tube Visualization */}
          <div className="flex-1 flex flex-col items-center justify-center p-4 md:p-8 relative">
             <div className="relative w-full max-w-[280px] md:max-w-[360px] lg:max-w-[420px] h-[400px] md:h-[500px] lg:h-[600px] border-4 border-t-0 border-slate-300/30 rounded-b-[60px] bg-gradient-to-b from-transparent to-slate-800/30 overflow-hidden backdrop-blur-sm shadow-[0_0_50px_rgba(255,255,255,0.05)] shrink-0">
                {/* Lip of beaker */}
                <div className="absolute -top-1 -left-2 -right-2 h-2 bg-slate-300/40 rounded-full z-30" />
                
                {/* Electricity Animation */}
                <AnimatePresence>
                  {activeTools.includes('electricity') && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-20 pointer-events-none flex flex-col items-center justify-center overflow-hidden mix-blend-screen"
                    >
                      <div className="absolute inset-0 bg-blue-400/20 animate-pulse" />
                      <Zap className="w-24 h-24 text-blue-300 drop-shadow-[0_0_15px_rgba(147,197,253,1)] animate-bounce mix-blend-screen" />
                      {/* Random lightning bolts */}
                      {[...Array(5)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="absolute w-1 h-1/2 bg-blue-300 shadow-[0_0_8px_rgba(147,197,253,0.8)]"
                          style={{ 
                            left: `${Math.random() * 80 + 10}%`,
                            top: `${Math.random() * 50}%`,
                            rotate: `${Math.random() * 45 - 22.5}deg`
                          }}
                          animate={{ 
                            opacity: [0, 1, 0, 1, 0],
                            scaleY: [0, 1, 1, 1, 0]
                          }}
                          transition={{ 
                            duration: Math.random() * 0.5 + 0.3,
                            repeat: Infinity,
                            delay: Math.random() * 2
                          }}
                        />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Burner Animation */}
                <AnimatePresence>
                  {activeTools.includes('burner') && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-20 pointer-events-none flex flex-col items-center justify-end overflow-hidden mix-blend-screen pb-4"
                    >
                      <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-orange-500/30 via-red-500/10 to-transparent" />
                      <Flame className="w-32 h-32 text-orange-400 drop-shadow-[0_0_25px_rgba(249,115,22,0.8)] animate-pulse mix-blend-screen" />
                      
                      {/* Fire particles */}
                      {[...Array(8)].map((_, i) => (
                        <motion.div
                          key={`fire-${i}`}
                          className="absolute bottom-4 w-3 h-3 rounded-full bg-yellow-400 mix-blend-screen shadow-[0_0_10px_rgba(253,224,71,1)]"
                          style={{ left: `${40 + Math.random() * 20}%` }}
                          animate={{ 
                            y: [0, -150 - Math.random() * 100],
                            x: [0, (Math.random() - 0.5) * 50],
                            opacity: [1, 0],
                            scale: [1, 0.5]
                          }}
                          transition={{ 
                            duration: 0.8 + Math.random() * 0.5,
                            repeat: Infinity,
                            delay: Math.random()
                          }}
                        />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Centrifuge Animation */}
                <AnimatePresence>
                  {activeTools.includes('centrifuge') && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-purple-900/10" />
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 0.5, repeat: Infinity, ease: "linear" }}
                        className="w-[120%] h-[120%] rounded-full border-[10px] border-dashed border-purple-400/30 absolute"
                      />
                      <motion.div
                        animate={{ rotate: -360 }}
                        transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                        className="w-full h-full rounded-full border-[20px] border-dotted border-purple-500/20 absolute"
                      />
                      <RefreshCw className="w-24 h-24 text-purple-400/50 absolute" />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Pressure Animation */}
                <AnimatePresence>
                  {activeTools.includes('pressure') && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-20 pointer-events-none flex flex-col items-center justify-center overflow-hidden"
                    >
                      <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-white/20 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-white/20 to-transparent" />
                      
                      <div className="flex flex-col justify-between h-full py-10 opacity-60">
                        <motion.div
                          animate={{ y: [0, 20, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                        >
                           <Wind className="w-20 h-20 text-white/80" />
                        </motion.div>
                        <motion.div
                          animate={{ y: [0, -20, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                        >
                           <Wind className="w-20 h-20 text-white/80 rotate-180" />
                        </motion.div>
                      </div>
                      
                      <motion.div 
                        className="absolute inset-4 border-4 border-white/20 rounded-[40px]"
                        animate={{ scaleX: [1, 0.95, 1], scaleY: [1, 0.98, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Stir Animation */}
                <AnimatePresence>
                  {activeTools.includes('stir') && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center overflow-hidden mix-blend-overlay"
                    >
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="w-[150%] h-[150%] border-[30px] border-dashed border-white/20 rounded-full"
                      />
                      <motion.div
                        animate={{ rotate: -360 }}
                        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                        className="absolute w-[100%] h-[100%] border-[20px] border-dashed border-white/30 rounded-full"
                      />
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                        className="absolute"
                      >
                         <RefreshCw className="w-32 h-32 text-white/50" />
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Tube Contents */}
                <div className="absolute bottom-0 left-0 right-0 w-full flex flex-col justify-end h-full overflow-y-auto overflow-x-hidden">
                  <AnimatePresence>
                    {[...tube].reverse().map((sub) => (
                      <motion.div
                        key={sub.id}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto', minHeight: '70px' }}
                        exit={{ opacity: 0, height: 0, minHeight: 0 }}
                        className="w-full relative flex flex-col md:flex-row md:items-center justify-between px-4 py-3 md:py-4 border-t border-white/20 group transition-all duration-300 gap-3"
                        style={{ 
                          backgroundColor: sub.color ? `${sub.color}D0` : 'rgba(51, 65, 85, 0.9)',
                          backdropFilter: 'blur(8px)',
                        }}
                      >
                        {sub.standardState === 'Liquid' && settings?.animation !== 'off' && (
                          <div className={`absolute inset-0 opacity-20 bg-white/20 pointer-events-none ${settings?.animation === 'hyper' ? 'animate-pulse' : 'animate-pulse delay-75'}`} />
                        )}
                        {sub.standardState === 'Gas' && settings?.animation !== 'off' && (
                          <div className={`absolute inset-0 opacity-30 bg-white pointer-events-none ${settings?.animation === 'hyper' ? 'blur-2xl' : 'blur-md'}`} />
                        )}
                        
                        <div className="z-10 flex items-center gap-3 md:gap-4 flex-1 min-w-0">
                          <span className="text-3xl md:text-4xl drop-shadow-md shrink-0">{getIconForState(sub.standardState)}</span>
                          <div className="drop-shadow-md flex-1 min-w-0">
                            <div className={`font-bold text-base md:text-lg leading-tight break-words whitespace-normal ${getSpecialStyle(sub.name)}`}>{sub.name}</div>
                            <div className="font-mono text-white/90 text-sm break-words whitespace-normal mt-0.5">{sub.formula}</div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2 pointer-events-auto z-20 self-start md:self-auto ml-12 md:ml-0 shrink-0">
                          <div className="flex items-center bg-black/50 rounded-lg px-3 py-2 border border-white/10 shadow-inner">
                            <span className="text-sm md:text-base font-mono text-white text-center min-w-[3.5rem] font-bold mr-3">{sub.amount} {sub.unit}</span>
                            <button 
                              onClick={() => openQuantityModal(sub, false)} 
                              className="text-xs font-bold bg-blue-600 hover:bg-blue-500 px-3 py-1.5 rounded-md text-white transition-colors uppercase tracking-wider shadow-lg"
                            >
                              EDIT
                            </button>
                          </div>
                          <button 
                            onClick={() => removeChemicalFromTube(sub.id)}
                            className="p-2.5 bg-red-500/20 hover:bg-red-500 text-red-200 hover:text-white rounded-lg transition-colors border border-red-500/30 hover:border-red-500 shadow-lg"
                            title="Remove"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  
                  {tube.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="text-center text-slate-400 italic text-base px-6">
                        The beaker is empty.<br/><span className="text-sm">Add chemicals from the left panel to begin.</span>
                      </div>
                    </div>
                  )}
                </div>
             </div>
             
             {/* Mixing Button */}
             <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={isMixing ? stopMixing : handleMix}
                disabled={tube.length === 0}
                className={`mt-6 md:mt-12 px-8 md:px-12 py-3 md:py-4 text-white text-xl md:text-2xl font-black tracking-widest rounded-2xl transition-all flex items-center gap-3 shrink-0 ${
                  tube.length === 0 
                    ? 'bg-slate-800 opacity-50 cursor-not-allowed' 
                    : isMixing 
                      ? 'bg-red-600 hover:bg-red-500 shadow-[0_0_30px_rgba(220,38,38,0.5)]' 
                      : 'bg-cyan-600 hover:bg-cyan-500 shadow-[0_0_30px_rgba(8,145,178,0.5)]'
                }`}
             >
                {isMixing ? (
                  <X className="w-6 h-6 md:w-8 md:h-8" />
                ) : (
                  <FlaskConical className="w-6 h-6 md:w-8 md:h-8" />
                )}
                {isMixing ? 'STOP MIXING' : 'MIX'}
             </motion.button>
          </div>
          
        </div>

        {/* Right Panel: Controls & Tools */}
        <div className={`${activeTab === 'equipment' ? 'flex' : 'hidden'} lg:flex w-full lg:w-72 border-l border-slate-800 bg-slate-900/50 flex-col h-full overflow-y-auto`}>
          
          <div className="p-6 flex-1">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Equipment</h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  toggleTool('stir');
                  if (!activeTools.includes('stir')) AudioEngine.playStirSound();
                }}
                className={`p-4 rounded-xl flex flex-col items-center gap-2 transition-all border ${
                  activeTools.includes('stir') 
                    ? 'bg-cyan-900/30 border-cyan-500/50 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]' 
                    : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <RefreshCw className="w-6 h-6" />
                <span className="text-xs font-semibold">Stir</span>
              </button>

              <button
                onClick={() => {
                  const water = commonChemicals.find(c => c.name === 'Water');
                  if (water) addChemicalToTube(water as Substance);
                  AudioEngine.playPourSound();
                }}
                className="p-4 rounded-xl flex flex-col items-center gap-2 transition-all border bg-slate-800/50 border-slate-700 text-blue-400 hover:bg-slate-800"
              >
                <Droplets className="w-6 h-6" />
                <span className="text-xs font-semibold">Add Water</span>
              </button>

              <button
                onClick={() => {
                  toggleTool('electricity');
                  if (!activeTools.includes('electricity')) AudioEngine.playElectricitySound();
                }}
                className={`p-4 rounded-xl flex flex-col items-center gap-2 transition-all border ${
                  activeTools.includes('electricity') 
                    ? 'bg-cyan-900/30 border-cyan-500/50 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]' 
                    : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <Zap className="w-6 h-6" />
                <span className="text-xs font-semibold">Electricity</span>
              </button>

              <button
                onClick={() => {
                  toggleTool('pressure');
                  if (!activeTools.includes('pressure')) AudioEngine.playPressureSound();
                }}
                className={`p-4 rounded-xl flex flex-col items-center gap-2 transition-all border ${
                  activeTools.includes('pressure') 
                    ? 'bg-cyan-900/30 border-cyan-500/50 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.15)]' 
                    : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <Wind className="w-6 h-6" />
                <span className="text-xs font-semibold">Pressure</span>
              </button>

              <button
                onClick={() => {
                  toggleTool('burner');
                  if (!activeTools.includes('burner')) AudioEngine.playBurnerSound();
                }}
                className={`p-4 rounded-xl flex flex-col items-center gap-2 transition-all border ${
                  activeTools.includes('burner') 
                    ? 'bg-orange-900/30 border-orange-500/50 text-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.15)]' 
                    : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <Flame className="w-6 h-6" />
                <span className="text-xs font-semibold">Fire</span>
              </button>

              <button
                onClick={() => {
                  toggleTool('centrifuge');
                  if (!activeTools.includes('centrifuge')) AudioEngine.playCentrifugeSound();
                }}
                className={`p-4 rounded-xl flex flex-col items-center gap-2 transition-all border ${
                  activeTools.includes('centrifuge') 
                    ? 'bg-purple-900/30 border-purple-500/50 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.15)]' 
                    : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                }`}
              >
                <RefreshCw className="w-6 h-6" />
                <span className="text-xs font-semibold">Centrifuge</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Reaction Results Overlay */}
      <AnimatePresence>
        {reaction && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-0 left-0 right-0 z-50 p-2 md:p-6 lg:px-24 pointer-events-none flex flex-col justify-end"
          >
            <div className={`pointer-events-auto max-h-[85vh] overflow-y-auto w-full max-w-5xl mx-auto rounded-2xl border shadow-2xl backdrop-blur-xl ${
              reaction.isSignificantReaction 
                ? 'bg-emerald-950/90 border-emerald-800/50' 
                : 'bg-slate-900/90 border-slate-700/50'
            }`}>
              
              <div className={`px-4 md:px-6 py-3 md:py-4 flex items-center justify-between border-b sticky top-0 z-10 ${reaction.isSignificantReaction ? 'border-emerald-800/50 bg-emerald-900/90 backdrop-blur-md' : 'border-slate-800 bg-slate-800/90 backdrop-blur-md'}`}>
                <div className="flex items-center gap-2 md:gap-3">
                  {reaction.isSignificantReaction ? (
                    <Zap className="w-5 h-5 md:w-6 md:h-6 text-emerald-400 shrink-0" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 md:w-6 md:h-6 text-slate-400 shrink-0" />
                  )}
                  <h2 className={`text-lg md:text-xl font-bold flex items-center gap-2 truncate ${reaction.isSignificantReaction ? 'text-emerald-400' : 'text-slate-300'}`}>
                    {reaction.isSignificantReaction ? 'REACTION DETECTED!' : 'NO SIGNIFICANT REACTION'}
                    {reaction.explosionSeverity && reaction.explosionSeverity > 0 ? (
                      <span className="text-2xl animate-pulse" title={`Explosion Severity: ${reaction.explosionSeverity}/10`}>
                        {Array.from({length: Math.min(3, Math.ceil(reaction.explosionSeverity / 3))}).map(()=>'💥').join('')}
                      </span>
                    ) : null}
                  </h2>
                </div>
                <button 
                  onClick={() => setReaction(null)}
                  className="p-2 hover:bg-black/20 rounded-full transition-colors shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                <div className="space-y-6">
                  
                  {reaction.explosionSeverity && reaction.explosionSeverity > 0 ? (
                    <div className="bg-red-950/60 border border-red-900 p-4 rounded-xl flex gap-4 items-start shadow-[0_0_20px_rgba(220,38,38,0.2)]">
                      <div className="text-4xl">💥</div>
                      <div>
                        <h4 className="font-bold text-red-500 mb-1 tracking-wide uppercase">Explosion Detected!</h4>
                        <p className="text-red-300/80 text-sm">
                          Severity Rating: <strong className="text-red-400">{reaction.explosionSeverity}/10</strong>
                        </p>
                      </div>
                    </div>
                  ) : null}

                  <div>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">What Happened?</h3>
                    <p className="text-slate-200 leading-relaxed">{reaction.whatHappened}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                      Why Did It Happen? <Brain className="w-5 h-5 text-purple-400" />
                    </h3>
                    <p className="text-slate-300 leading-relaxed text-sm bg-black/20 p-4 rounded-xl border border-white/5">
                      {reaction.whyDidItHappen}
                    </p>
                  </div>
                </div>
                
                <div className="space-y-6">
                  {reaction.isSignificantReaction && (
                    <div className="bg-black/30 p-4 rounded-xl border border-white/5">
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                        Result / Product <FlaskConical className="w-4 h-4 text-cyan-400" />
                      </h3>
                      <div className="flex items-center justify-between">
                        <div className="font-mono text-2xl text-cyan-300 font-bold">{reaction.resultFormula}</div>
                        <div className="px-3 py-1 bg-slate-800 rounded-lg text-sm text-slate-300 flex items-center gap-2">
                          {getIconForState(reaction.resultState)} {reaction.resultState}
                        </div>
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap gap-2">
                        {reaction.visualEffects?.map((fx, i) => (
                          <span key={i} className="text-xs px-2 py-1 bg-white/10 rounded border border-white/10">
                            {fx}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-4">
                     <div className="flex-1 bg-black/30 p-4 rounded-xl border border-white/5">
                       <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">Conditions <Thermometer className="w-3 h-3 text-red-400" /></h3>
                       <div className="text-sm text-slate-300">
                         {reaction.newTemperature !== undefined && Math.round(reaction.newTemperature) !== Math.round(reaction.conditionsAtTimeOfReaction?.temperature ?? temperature) ? (
                           <>
                             <span className="text-slate-500 line-through">{reaction.conditionsAtTimeOfReaction?.temperature}°C</span>
                             <span className="mx-2 text-slate-500">→</span>
                             <span className={`${reaction.newTemperature > (reaction.conditionsAtTimeOfReaction?.temperature ?? 0) ? 'text-orange-400' : 'text-blue-400'} font-bold`}>{Math.round(reaction.newTemperature)}°C</span>
                           </>
                         ) : (
                           <>{reaction.conditionsAtTimeOfReaction?.temperature ?? temperature}°C</>
                         )}
                         {(reaction.conditionsAtTimeOfReaction?.tools || activeTools).length > 0 && <span className="ml-2 block mt-1 text-xs text-slate-400">Tools: {(reaction.conditionsAtTimeOfReaction?.tools || activeTools).join(', ')}</span>}
                       </div>
                     </div>
                     <div className="flex-1 bg-black/30 p-4 rounded-xl border border-white/5">
                       <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Feasibility</h3>
                       <div className="text-sm flex items-center gap-2">
                         {reaction.canOccur ? (
                           <><span className="text-emerald-400">✅</span> Possible</>
                         ) : (
                           <><span className="text-red-400">❌</span> Not Expected</>
                         )}
                       </div>
                     </div>
                  </div>

                  {reaction.safetyTip && (
                    <div className="bg-amber-950/40 border border-amber-900/50 p-4 rounded-xl flex gap-3 items-start">
                      <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-amber-500 text-sm mb-1">Safety Tip</h4>
                        <p className="text-amber-200/80 text-xs leading-relaxed">
                          {reaction.safetyTip}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {quantityModal.isOpen && quantityModal.substance && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="w-full max-w-md bg-slate-900 border border-slate-700/50 rounded-3xl shadow-2xl p-8 relative overflow-hidden"
            >
              <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-500/40 via-transparent to-transparent" />
              <button 
                onClick={() => setQuantityModal({ isOpen: false, substance: null, isNew: true })}
                className="absolute top-4 right-4 p-2 bg-slate-800/80 hover:bg-slate-700 rounded-full transition-colors z-10 backdrop-blur-sm"
              >
                <X className="w-5 h-5 text-slate-300" />
              </button>
              
              <div className="flex items-center gap-3 mb-6 relative z-10">
                <div className="p-3 bg-blue-500/10 text-blue-400 rounded-2xl">
                  <Scale className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-white tracking-wide">Set Quantity</h3>
                  <p className="text-slate-400 text-sm">Configure reaction parameters.</p>
                </div>
              </div>
              
              <div className="bg-slate-950/50 rounded-2xl p-4 border border-slate-800/50 flex items-center gap-4 mb-8 relative z-10">
                <div className="text-4xl drop-shadow-md">{getIconForState(quantityModal.substance.standardState)}</div>
                <div className="flex-1 min-w-0">
                  <div className={`font-bold text-xl truncate ${getSpecialStyle(quantityModal.substance.name)}`}>{quantityModal.substance.name}</div>
                  <div className="font-mono text-slate-400 text-sm tracking-widest">{quantityModal.substance.formula}</div>
                </div>
              </div>
              
              <div className="space-y-6 mb-8 relative z-10">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Measurement Amount</label>
                  <input 
                    type="number" 
                    value={qAmount}
                    onChange={(e) => setQAmount(e.target.value)}
                    min="0"
                    step="0.1"
                    className="w-full bg-slate-950 border-2 border-slate-800 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-blue-500 transition-colors font-mono text-2xl tracking-wider text-center shadow-inner"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Unit System</label>
                  <div className="grid grid-cols-4 gap-2">
                    {['kg', 'g', 'L', 'mL'].map(unit => (
                      <button
                        key={unit}
                        onClick={() => setQUnit(unit)}
                        className={`py-3 rounded-xl font-bold transition-all ${qUnit === unit ? 'bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                      >
                        {unit}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              
              <button 
                onClick={confirmQuantity}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-lg tracking-widest rounded-xl transition-all shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:shadow-[0_0_30px_rgba(37,99,235,0.5)] relative z-10"
              >
                CONFIRM
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
