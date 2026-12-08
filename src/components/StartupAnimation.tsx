import { motion } from 'motion/react';
import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';

export default function StartupAnimation() {
  const setView = useGameStore((state) => state.setView);

  useEffect(() => {
    const timer = setTimeout(() => {
      setView('menu');
    }, 4500);
    return () => clearTimeout(timer);
  }, [setView]);

  return (
    <div className="fixed inset-0 bg-slate-950 flex flex-col items-center justify-center overflow-hidden z-50">
      {/* Background Particles */}
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full bg-blue-500/20 blur-xl"
          initial={{
            x: Math.random() * window.innerWidth - window.innerWidth / 2,
            y: Math.random() * window.innerHeight - window.innerHeight / 2,
            scale: 0,
            opacity: 0,
          }}
          animate={{
            x: Math.random() * window.innerWidth - window.innerWidth / 2,
            y: Math.random() * window.innerHeight - window.innerHeight / 2,
            scale: [0, Math.random() * 2 + 1, 0],
            opacity: [0, 0.8, 0],
          }}
          transition={{
            duration: Math.random() * 3 + 2,
            repeat: Infinity,
            repeatType: 'reverse',
          }}
          style={{
            width: Math.random() * 100 + 50,
            height: Math.random() * 100 + 50,
          }}
        />
      ))}

      {/* Main Logo & Text */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center gap-6"
      >
        <motion.div 
          className="text-6xl text-cyan-400 drop-shadow-[0_0_15px_rgba(34,211,238,0.8)]"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        >
          ⚛️
        </motion.div>
        
        <h1 className="text-4xl md:text-5xl font-bold text-white tracking-widest text-center uppercase font-mono">
          Chemistry Lab
          <br />
          <span className="text-2xl text-cyan-400">Simulator</span>
        </h1>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="mt-8 flex items-center gap-3 text-slate-300 text-lg font-medium"
        >
          <span>DEVELOPED BY</span>
          <span className="text-white font-bold tracking-wide">ADIYAT SALAM</span>
          <span className="text-2xl" title="Bangladesh">🇧🇩</span>
        </motion.div>
      </motion.div>
    </div>
  );
}
