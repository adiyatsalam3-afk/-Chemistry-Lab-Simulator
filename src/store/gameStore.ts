import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export type PhysicalState = 'Solid' | 'Liquid' | 'Gas' | 'Aqueous';
export type SubstanceType = 'Element' | 'Compound';

export interface Substance {
  id: string;
  name: string;
  symbol: string;
  formula: string;
  type: SubstanceType;
  standardState: PhysicalState;
  color: string;
  amount?: number;
  unit?: string;
  description?: string;
}

export interface ReactionResult {
  id: string;
  isSignificantReaction: boolean;
  whatHappened: string;
  whyDidItHappen: string;
  resultFormula: string;
  resultState: PhysicalState;
  canOccur: boolean;
  safetyTip: string;
  visualEffects: string[];
  newTemperature?: number;
  explosionSeverity?: number;
  timestamp: number;
  conditionsAtTimeOfReaction?: { temperature: number; tools: string[] };
}

export interface Discovery {
  id: string;
  substances: Substance[];
  conditions: any;
  result: ReactionResult;
}

export interface GameStats {
  experimentsCompleted: number;
  successfulReactions: number;
  failedReactions: number;
  searchesPerformed: number;
  uniqueSubstancesSearched: string[];
  elementsDiscovered: string[];
  compoundsDiscovered: string[];
  solidsDiscovered: string[];
  liquidsDiscovered: string[];
  gasesDiscovered: string[];
  quantitySystemUsed: boolean;
  temperatureChanged: boolean;
  temperaturesUsed: number[];
  safetyPanelOpenedCount: number;
  invalidCombinations: number;
  maxTemperature: number;
  minTemperature: number;
  mixerUsed: number;
  reactionsExplanationsRead: number;
  experimentsWithoutSaving: number;
  discoveriesUnlocked: number;
  reactionsDiscovered: string[];
  tubeElementAdded: boolean;
  mixedTwoSubstances: boolean;
  
  xp: number;
  coins: number;
  
  unlockedAchievements: string[];
  completedMissions: string[];
  badges: string[];
  titles: string[];
}

export interface Settings {
  graphics: 'low' | 'medium';
  animation: 'off' | 'normal' | 'hyper';
  performance: 'low' | 'normal' | 'hyper';
}

interface GameState {
  userId: string | null;
  setUserId: (id: string | null) => void;
  view: 'startup' | 'menu' | 'laboratory' | 'discoveries' | 'assistant' | 'safety' | 'settings' | 'elements' | 'missions';
  setView: (view: GameState['view']) => void;
  
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => void;
  
  score: number;
  stats: GameStats;
  notifications: { id: string; message: string; icon: string }[];
  addNotification: (message: string, icon: string) => void;
  removeNotification: (id: string) => void;
  updateStats: (updates: Partial<GameStats> | ((prev: GameStats) => Partial<GameStats>)) => void;
  unlockAchievement: (id: string) => void;
  completeMission: (id: string, rewardType: string, rewardValue: string | number) => void;
  
  tube: Substance[];
  addChemicalToTube: (substance: Substance) => void;
  updateChemicalQuantity: (id: string, amount: number, unit: string) => void;
  removeChemicalFromTube: (id: string) => void;
  clearTube: () => void;
  
  temperature: number;
  setTemperature: (temp: number) => void;
  
  activeTools: string[];
  toggleTool: (tool: string) => void;
  
  discoveries: Discovery[];
  addDiscovery: (discovery: Discovery) => void;

  assistantMessages: {role: 'user'|'model', text: string}[];
  addAssistantMessage: (msg: {role: 'user'|'model', text: string}) => void;
  clearAssistantMessages: () => void;
}

export const useGameStore = create<GameState>((set) => ({
  userId: null,
  setUserId: (userId) => set({ userId }),
  view: 'startup',
  setView: (view) => set({ view }),
  
  settings: {
    graphics: 'medium',
    animation: 'normal',
    performance: 'normal'
  },
  updateSettings: (newSettings) => set((state) => ({
    settings: { ...state.settings, ...newSettings }
  })),
  
  score: 0,
  stats: {
    experimentsCompleted: 0,
    successfulReactions: 0,
    failedReactions: 0,
    searchesPerformed: 0,
    uniqueSubstancesSearched: [],
    elementsDiscovered: [],
    compoundsDiscovered: [],
    solidsDiscovered: [],
    liquidsDiscovered: [],
    gasesDiscovered: [],
    quantitySystemUsed: false,
    temperatureChanged: false,
    temperaturesUsed: [],
    safetyPanelOpenedCount: 0,
    invalidCombinations: 0,
    maxTemperature: 20,
    minTemperature: 20,
    mixerUsed: 0,
    reactionsExplanationsRead: 0,
    experimentsWithoutSaving: 0,
    discoveriesUnlocked: 0,
    reactionsDiscovered: [],
    tubeElementAdded: false,
    mixedTwoSubstances: false,
    xp: 0,
    coins: 0,
    unlockedAchievements: [],
    completedMissions: [],
    badges: [],
    titles: []
  },
  notifications: [],
  addNotification: (message, icon) => set((state) => ({
    notifications: [...state.notifications, { id: uuidv4(), message, icon }]
  })),
  removeNotification: (id) => set((state) => ({
    notifications: state.notifications.filter(n => n.id !== id)
  })),
  updateStats: (updates) => set((state) => ({
    stats: { ...state.stats, ...(typeof updates === 'function' ? updates(state.stats) : updates) }
  })),
  unlockAchievement: (id) => set((state) => {
    if (state.stats.unlockedAchievements.includes(id)) return state;
    return { 
      stats: { ...state.stats, unlockedAchievements: [...state.stats.unlockedAchievements, id] },
      notifications: [...state.notifications, { id: uuidv4(), message: 'Achievement Unlocked!', icon: '🏆' }]
    };
  }),
  completeMission: (id, rewardType, rewardValue) => set((state) => {
    if (state.stats.completedMissions.includes(id)) return state;
    const newStats = { ...state.stats, completedMissions: [...state.stats.completedMissions, id] };
    if (rewardType === 'XP') newStats.xp += (rewardValue as number);
    if (rewardType === 'Badge') newStats.badges = [...newStats.badges, rewardValue as string];
    if (rewardType === 'Title') newStats.titles = [...newStats.titles, rewardValue as string];
    return { 
      stats: newStats,
      notifications: [...state.notifications, { id: uuidv4(), message: 'Mission Complete!', icon: '🎯' }]
    };
  }),
  
  tube: [],
  addChemicalToTube: (substance) => set((state) => ({ 
    tube: [...state.tube, { 
      ...substance, 
      id: uuidv4(),
      amount: substance.amount || (substance.standardState === 'Solid' ? 10 : 100),
      unit: substance.unit || (substance.standardState === 'Solid' ? 'g' : 'mL')
    }] 
  })),
  updateChemicalQuantity: (id, amount, unit) => set((state) => ({
    tube: state.tube.map((s) => s.id === id ? { ...s, amount: Math.max(0.001, amount), unit } : s)
  })),
  removeChemicalFromTube: (id) => set((state) => ({ tube: state.tube.filter((s) => s.id !== id) })),
  clearTube: () => set({ tube: [] }),
  
  temperature: 20,
  setTemperature: (temperature) => set({ temperature }),
  
  activeTools: [],
  toggleTool: (tool) => set((state) => ({
    activeTools: state.activeTools.includes(tool)
      ? state.activeTools.filter((t) => t !== tool)
      : [...state.activeTools, tool]
  })),
  
  discoveries: [],
  addDiscovery: (discovery) => set((state) => {
    // Check if EXACT SAME experiment was performed (same formula AND same substances)
    const exists = state.discoveries.some(d => {
      const sameResult = d.result.resultFormula === discovery.result.resultFormula;
      if (!sameResult) return false;
      
      const prevSubstances = d.substances.map(s => s.name).sort().join(',');
      const newSubstances = discovery.substances.map(s => s.name).sort().join(',');
      return prevSubstances === newSubstances;
    });

    if (exists || !discovery.result.resultFormula || discovery.result.resultFormula === 'None') return state;
    
    return { 
      discoveries: [...state.discoveries, discovery],
      score: state.score + 10
    };
  }),

  assistantMessages: [
    { role: 'model', text: 'Hello! I am your Chemistry Assistant. Ask me about elements, reactions, safety, or anything related to chemistry!' }
  ],
  addAssistantMessage: (msg) => set((state) => ({ assistantMessages: [...state.assistantMessages, msg] })),
  clearAssistantMessages: () => set({ 
    assistantMessages: [
      { role: 'model', text: 'Hello! I am your Chemistry Assistant. Ask me about elements, reactions, safety, or anything related to chemistry!' }
    ]
  }),
}));
