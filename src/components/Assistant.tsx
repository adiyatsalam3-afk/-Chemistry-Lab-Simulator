import { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { useGameStore, Substance } from '../store/gameStore';
import { ArrowLeft, Send, Bot, User, Atom, Trash2 } from 'lucide-react';
import { commonChemicals } from '../data/chemicals';

export default function Assistant() {
  const { setView, clearTube, addChemicalToTube, setTemperature, activeTools, toggleTool, assistantMessages, addAssistantMessage, clearAssistantMessages, addNotification } = useGameStore();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [assistantMessages]);

  const handleExperimentAction = (action: any) => {
    if (!action || !action.substances) return;
    
    // Set up the lab
    useGameStore.getState().clearTube();
    
    let addedCount = 0;
    if (action.substances && Array.isArray(action.substances) && action.substances.length > 0) {
      action.substances.forEach((subName: string) => {
        const cleanName = subName.trim().toLowerCase();
        // Try to find the chemical in our database (case-insensitive fuzzy match)
        const chemical = commonChemicals.find(c => 
          c.name.toLowerCase() === cleanName || 
          cleanName.includes(c.name.toLowerCase()) ||
          c.name.toLowerCase().includes(cleanName) ||
          c.formula.toLowerCase() === cleanName
        );
        
        if (chemical) {
          useGameStore.getState().addChemicalToTube(chemical as Substance);
          addedCount++;
        }
      });
    }

    if (action.temperature !== undefined && action.temperature !== null) {
      useGameStore.getState().setTemperature(action.temperature);
    }

    if (action.tools && Array.isArray(action.tools) && action.tools.length > 0) {
      // clear existing tools by toggling them off
      const currentTools = useGameStore.getState().activeTools;
      currentTools.forEach(t => useGameStore.getState().toggleTool(t as any));
      
      // toggle requested tools on
      action.tools.forEach((t: string) => {
        const toolLower = t.trim().toLowerCase();
        if (['stir', 'electricity', 'pressure', 'burner', 'centrifuge'].includes(toolLower)) {
          useGameStore.getState().toggleTool(toolLower as any);
        }
      });
    }

    if (addedCount > 0) {
      useGameStore.getState().addNotification(`Assistant setting up lab with ${addedCount} substance(s)...`, '🤖');
      // Go to laboratory
      setView('laboratory');
    } else {
      useGameStore.getState().addNotification("I couldn't find those exact chemicals in the lab database.", '⚠️');
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = { role: 'user' as const, text: input };
    addAssistantMessage(userMsg);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg.text, history: assistantMessages })
      });
      const data = await res.json();
      
      addAssistantMessage({ role: 'model', text: data.text });

      if (data.action && data.action.substances && data.action.substances.length > 0) {
        setTimeout(() => handleExperimentAction(data.action), 1500); // Wait a moment so user can read text before redirect
      }
    } catch (err) {
      console.error(err);
      addAssistantMessage({ role: 'model', text: 'Sorry, I encountered an error communicating with my neural network.' });
    } finally {
      setIsLoading(false);
    }
  };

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
        <div className="text-xl font-bold font-mono tracking-widest text-emerald-400 flex items-center gap-2">
          <Bot className="w-6 h-6" />
          ASSISTANT
        </div>
        <button 
          onClick={clearAssistantMessages}
          title="Clear Chat History"
          className="p-2 hover:bg-slate-800 rounded-lg transition-colors text-slate-400 hover:text-red-400"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </header>

      <div className="flex-1 max-w-4xl w-full mx-auto flex flex-col p-4 md:p-6 overflow-hidden">
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto space-y-6 pr-2 mb-4 scroll-smooth"
        >
          {assistantMessages.map((msg, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                msg.role === 'user' ? 'bg-cyan-600' : 'bg-emerald-600'
              }`}>
                {msg.role === 'user' ? <User className="w-5 h-5 text-white" /> : <Atom className="w-6 h-6 text-white" />}
              </div>
              <div className={`px-5 py-3 rounded-2xl max-w-[80%] ${
                msg.role === 'user' 
                  ? 'bg-cyan-900/50 border border-cyan-800 rounded-tr-sm' 
                  : 'bg-slate-800 border border-slate-700 rounded-tl-sm'
              }`}>
                <p className="text-slate-200 whitespace-pre-wrap leading-relaxed">{msg.text}</p>
              </div>
            </motion.div>
          ))}
          {isLoading && (
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center shrink-0">
                <Atom className="w-6 h-6 text-white animate-spin-slow" />
              </div>
              <div className="px-5 py-3 rounded-2xl bg-slate-800 border border-slate-700 rounded-tl-sm flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-slate-500 animate-bounce" />
                <div className="w-2 h-2 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="w-2 h-2 rounded-full bg-slate-500 animate-bounce" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask a chemistry question..."
            className="w-full bg-slate-900 border border-slate-700 rounded-2xl pl-6 pr-14 py-4 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all shadow-lg"
          />
          <button 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:hover:bg-emerald-600 text-white rounded-xl transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
