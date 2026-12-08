import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGameStore } from '../store/gameStore';
import { achievements, missions } from '../data/achievements';
import * as Icons from 'lucide-react';
import { ArrowLeft, Trophy, Target, Star, Medal, Crown } from 'lucide-react';

export default function Missions() {
  const { setView, stats } = useGameStore();
  const [activeTab, setActiveTab] = useState<'missions' | 'achievements'>('missions');

  const calcLevel = (xp: number) => {
    if (xp < 500) return 'Beginner';
    if (xp < 1500) return 'Intermediate';
    if (xp < 3500) return 'Advanced';
    return 'Master';
  };

  const currentLevel = calcLevel(stats.xp);

  const getDynamicIcon = (iconName: string) => {
    const IconComponent = (Icons as any)[iconName] || Icons.HelpCircle;
    return <IconComponent className="w-8 h-8" />;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col">
      <header className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <button 
          onClick={() => setView('menu')}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          BACK
        </button>
        <div className="flex items-center gap-2 font-bold tracking-widest text-yellow-400">
          <Trophy className="w-6 h-6" />
          PROGRESS
        </div>
        <div className="flex items-center gap-4 text-right font-mono text-sm">
          <span className="text-yellow-400">{stats.xp} XP</span>
          <span className="text-blue-400">{currentLevel}</span>
        </div>
      </header>

      <div className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-8">
        <div className="flex border-b border-slate-800 mb-8">
          <button 
            onClick={() => setActiveTab('missions')}
            className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${activeTab === 'missions' ? 'text-yellow-400 border-yellow-400' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
          >
            Missions
          </button>
          <button 
            onClick={() => setActiveTab('achievements')}
            className={`flex-1 py-4 text-sm font-bold uppercase tracking-wider transition-colors border-b-2 ${activeTab === 'achievements' ? 'text-yellow-400 border-yellow-400' : 'text-slate-500 border-transparent hover:text-slate-300'}`}
          >
            Achievements
          </button>
        </div>

        {activeTab === 'missions' && (
          <div className="space-y-12">
            {(['Beginner', 'Intermediate', 'Advanced', 'Special'] as const).map(category => (
              <div key={category}>
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  {category === 'Beginner' && <Star className="text-green-400" />}
                  {category === 'Intermediate' && <Star className="text-yellow-400" />}
                  {category === 'Advanced' && <Star className="text-red-400" />}
                  {category === 'Special' && <Crown className="text-purple-400" />}
                  {category} Missions
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {missions.filter(m => m.category === category).map(mission => {
                    const isCompleted = stats.completedMissions.includes(mission.id);
                    return (
                      <div key={mission.id} className={`p-4 rounded-xl border flex gap-4 ${isCompleted ? 'bg-green-950/30 border-green-900/50 opacity-70' : 'bg-slate-900/50 border-slate-800'}`}>
                        <div className={`shrink-0 mt-1 ${isCompleted ? 'text-green-400' : 'text-blue-400'}`}>
                          {getDynamicIcon(mission.icon)}
                        </div>
                        <div className="flex-1">
                          <h4 className={`font-bold ${isCompleted ? 'text-green-400' : 'text-white'}`}>{mission.title}</h4>
                          <p className="text-sm text-slate-400 mt-1 mb-3">{mission.description}</p>
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                            <span className="text-slate-500">Reward:</span>
                            <span className="text-yellow-400">{mission.rewardValue} {mission.rewardType}</span>
                          </div>
                        </div>
                        {isCompleted && (
                          <div className="shrink-0 flex items-center">
                            <div className="px-3 py-1 bg-green-900/50 text-green-400 font-bold text-xs uppercase rounded-lg border border-green-700/50">Done</div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'achievements' && (
          <div className="space-y-12">
            {(['Beginner', 'Intermediate', 'Advanced', 'Fun'] as const).map(category => (
              <div key={category}>
                <h3 className="text-xl font-bold mb-4">{category} Achievements</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {achievements.filter(a => a.category === category).map(achievement => {
                    const isUnlocked = stats.unlockedAchievements.includes(achievement.id);
                    return (
                      <div key={achievement.id} className={`p-4 rounded-xl border flex gap-4 items-center ${isUnlocked ? 'bg-yellow-950/20 border-yellow-900/50' : 'bg-slate-900/20 border-slate-800 opacity-50 grayscale'}`}>
                        <div className={`shrink-0 p-3 rounded-full ${isUnlocked ? 'bg-yellow-500/20 text-yellow-400' : 'bg-slate-800 text-slate-500'}`}>
                          {getDynamicIcon(achievement.icon)}
                        </div>
                        <div>
                          <h4 className={`font-bold ${isUnlocked ? 'text-yellow-400' : 'text-slate-300'}`}>{achievement.title}</h4>
                          <p className="text-sm text-slate-400 mt-1 leading-relaxed">{achievement.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
