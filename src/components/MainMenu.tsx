import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGameStore } from '../store/gameStore';
import { TestTubes, BookOpen, Atom, MessageSquare, ShieldAlert, Settings, Trophy, User } from 'lucide-react';
import AuthModal from './AuthModal';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';

export default function MainMenu() {
  const { setView, score, discoveries, settings, userId } = useGameStore();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const menuItems = [
    { id: 'laboratory', label: 'START EXPERIMENT', icon: TestTubes, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { id: 'discoveries', label: 'DISCOVERIES', icon: BookOpen, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { id: 'missions', label: 'MISSIONS & ACHIEVEMENTS', icon: Trophy, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { id: 'elements', label: 'ELEMENTS', icon: Atom, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { id: 'assistant', label: 'CHEMISTRY ASSISTANT', icon: MessageSquare, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { id: 'safety', label: 'SAFETY', icon: ShieldAlert, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { id: 'settings', label: 'SETTINGS', icon: Settings, color: 'text-slate-400', bg: 'bg-slate-500/10' },
  ] as const;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative ambient background */}
      {settings.graphics !== 'low' && (
        <>
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-900/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-900/20 rounded-full blur-3xl pointer-events-none" />
        </>
      )}

      {/* Auth Control */}
      <div className="absolute top-6 right-6 z-20">
        {userId ? (
          <div className="flex items-center gap-4 bg-slate-900/50 border border-slate-800 rounded-xl p-2 pr-4 backdrop-blur-sm">
            <div className="bg-cyan-900/30 p-2 rounded-lg">
              <User className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="text-sm">
              <div className="text-slate-400 text-xs">Logged in</div>
              <div className="font-bold text-slate-200 truncate max-w-[120px]">{auth.currentUser?.email}</div>
            </div>
            <button 
              onClick={() => signOut(auth)}
              className="ml-2 text-xs font-bold text-red-400 hover:text-red-300 transition-colors uppercase tracking-wider"
            >
              Sign out
            </button>
          </div>
        ) : (
          <button 
            onClick={() => setShowAuthModal(true)}
            className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-xl font-bold transition-colors shadow-lg"
          >
            <User className="w-4 h-4" />
            Login / Sign Up
          </button>
        )}
      </div>

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 text-center z-10"
      >
        <div className={`inline-flex items-center justify-center p-4 rounded-2xl bg-slate-900/50 border border-slate-800 mb-6 ${settings.graphics === 'medium' ? 'shadow-xl backdrop-blur-sm' : ''}`}>
          <Atom className="w-12 h-12 text-cyan-400 mr-4" />
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-white uppercase font-mono">
            ChemLab <span className="text-cyan-400 font-light">Simulator</span>
          </h1>
        </div>
        
        <div className="flex justify-center gap-6 text-sm font-bold font-mono tracking-widest text-slate-300">
          <div className="flex items-center gap-2 bg-slate-900/50 px-4 py-2 rounded-xl border border-slate-800">
            <Trophy className="w-5 h-5 text-yellow-400" />
            SCORE: <span className="text-yellow-400 text-lg">{score}</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-900/50 px-4 py-2 rounded-xl border border-slate-800">
            <BookOpen className="w-5 h-5 text-purple-400" />
            DISCOVERIES: <span className="text-purple-400 text-lg">{discoveries.length}/2.5k</span>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-4xl z-10">
        {menuItems.map((item, index) => (
          <motion.button
            key={item.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02, backgroundColor: 'rgba(30, 41, 59, 0.8)' }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              if (item.id === 'safety') {
                useGameStore.getState().updateStats((prev) => ({ safetyPanelOpenedCount: prev.safetyPanelOpenedCount + 1 }));
              }
              setView(item.id as any);
            }}
            className="group flex items-center p-6 bg-slate-900/60 border border-slate-800 rounded-2xl backdrop-blur-md transition-all text-left overflow-hidden relative"
          >
            <div className={`p-4 rounded-xl mr-6 ${item.bg} group-hover:scale-110 transition-transform duration-300`}>
              <item.icon className={`w-8 h-8 ${item.color}`} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-wide">{item.label}</h2>
              <p className="text-slate-400 text-sm mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                Enter module
              </p>
            </div>
            
            {/* Hover shine effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-[100%] group-hover:animate-[shine_1.5s_ease-in-out_infinite]" />
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
      </AnimatePresence>
    </div>
  );
}
