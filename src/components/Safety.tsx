import { motion } from 'motion/react';
import { useGameStore } from '../store/gameStore';
import { ArrowLeft, ShieldAlert, AlertTriangle, Eye, Flame, Droplets } from 'lucide-react';

export default function Safety() {
  const setView = useGameStore((state) => state.setView);

  const rules = [
    {
      icon: Eye,
      title: "Wear Protective Gear",
      desc: "Always wear safety goggles, gloves, and a lab coat when conducting real experiments. This simulator doesn't require gear, but real life does!"
    },
    {
      icon: AlertTriangle,
      title: "Know Your Chemicals",
      desc: "Read safety data sheets (SDS) before handling any substance. Be aware of flammability, toxicity, and reactivity."
    },
    {
      icon: Flame,
      title: "Fire Safety",
      desc: "Keep flammable substances away from heat sources. Know the location of the fire extinguisher and fire blanket."
    },
    {
      icon: Droplets,
      title: "Spill Procedures",
      desc: "Clean up spills immediately using appropriate procedures. Acid spills require neutralizing agents, not just water."
    }
  ];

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
        <div className="text-xl font-bold font-mono tracking-widest text-amber-400 flex items-center gap-2">
          <ShieldAlert className="w-6 h-6" />
          SAFETY MANUAL
        </div>
        <div className="w-24"></div>
      </header>

      <div className="flex-1 max-w-3xl w-full mx-auto p-6 md:p-8 flex flex-col">
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-950/30 border border-amber-900/50 rounded-2xl p-6 md:p-8 mb-8 flex gap-6 items-start shadow-xl"
        >
          <ShieldAlert className="w-16 h-16 text-amber-500 shrink-0" />
          <div>
            <h2 className="text-2xl font-black text-amber-400 mb-2 tracking-wide uppercase">Virtual Simulator Warning</h2>
            <p className="text-amber-200/80 leading-relaxed text-lg">
              This application is an educational simulation. The reactions demonstrated here may be simplified or accelerated for educational purposes. 
              <br/><br/>
              <strong>NEVER</strong> attempt to recreate dangerous chemical reactions at home or without proper professional supervision and safety equipment in a certified laboratory.
            </p>
          </div>
        </motion.div>

        <h3 className="text-xl font-bold text-slate-300 mb-6 uppercase tracking-wider">General Lab Rules</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rules.map((rule, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="bg-slate-900 p-6 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors"
            >
              <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center mb-4">
                <rule.icon className="w-6 h-6 text-cyan-400" />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">{rule.title}</h4>
              <p className="text-slate-400 text-sm leading-relaxed">{rule.desc}</p>
            </motion.div>
          ))}
        </div>

      </div>
    </div>
  );
}
