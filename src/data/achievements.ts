export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'Beginner' | 'Intermediate' | 'Advanced' | 'Fun';
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  rewardType: 'XP' | 'Title' | 'Badge';
  rewardValue: string | number;
  icon: string;
  category: 'Beginner' | 'Intermediate' | 'Advanced' | 'Special';
}

export const achievements: Achievement[] = [
  // Beginner
  { id: 'first_experiment', title: 'First Experiment', description: 'Complete your first experiment.', icon: 'FlaskConical', category: 'Beginner' },
  { id: 'first_reaction', title: 'First Reaction', description: 'Trigger your first successful reaction.', icon: 'Zap', category: 'Beginner' },
  { id: 'curious_mind', title: 'Curious Mind', description: 'Search for your first substance.', icon: 'Search', category: 'Beginner' },
  { id: 'element_explorer', title: 'Element Explorer', description: 'Discover 5 elements.', icon: 'Atom', category: 'Beginner' },
  { id: 'states_of_matter', title: 'States of Matter', description: 'Discover a solid, liquid, and gas.', icon: 'Droplets', category: 'Beginner' },
  { id: 'liquid_explorer', title: 'Liquid Explorer', description: 'Discover 5 liquids.', icon: 'Droplets', category: 'Beginner' },
  { id: 'gas_explorer', title: 'Gas Explorer', description: 'Discover 5 gases.', icon: 'Wind', category: 'Beginner' },
  { id: 'solid_explorer', title: 'Solid Explorer', description: 'Discover 5 solids.', icon: 'Hexagon', category: 'Beginner' },
  { id: 'measure_it', title: 'Measure It', description: 'Use the Quantity system for the first time.', icon: 'Scale', category: 'Beginner' },
  { id: 'heat_up', title: 'Heat Up', description: 'Change the temperature of an experiment.', icon: 'Thermometer', category: 'Beginner' },
  
  // Intermediate
  { id: 'lab_rookie', title: 'Lab Rookie', description: 'Complete 10 experiments.', icon: 'Beaker', category: 'Intermediate' },
  { id: 'reaction_hunter', title: 'Reaction Hunter', description: 'Discover 10 different reactions.', icon: 'Zap', category: 'Intermediate' },
  { id: 'knowledge_seeker', title: 'Knowledge Seeker', description: 'Unlock 20 discoveries.', icon: 'BookOpen', category: 'Intermediate' },
  { id: 'search_master', title: 'Search Master', description: 'Search for 50 different substances.', icon: 'Search', category: 'Intermediate' },
  { id: 'precision_chemist', title: 'Precision Chemist', description: 'Complete an experiment using a specific quantity.', icon: 'Target', category: 'Intermediate' },
  { id: 'temperature_master', title: 'Temperature Master', description: 'Perform experiments at 5 different temperatures.', icon: 'Flame', category: 'Intermediate' },
  { id: 'gas_specialist', title: 'Gas Specialist', description: 'Discover 10 gaseous substances.', icon: 'Wind', category: 'Intermediate' },
  { id: 'liquid_specialist', title: 'Liquid Specialist', description: 'Discover 10 liquids.', icon: 'Droplets', category: 'Intermediate' },
  { id: 'solid_specialist', title: 'Solid Specialist', description: 'Discover 10 solids.', icon: 'Hexagon', category: 'Intermediate' },
  { id: 'why_did_it_react', title: 'Why Did It React?', description: 'Read 25 automatic reaction explanations.', icon: 'Brain', category: 'Intermediate' },

  // Advanced
  { id: 'compound_collector', title: 'Compound Collector', description: 'Discover 25 compounds.', icon: 'Network', category: 'Advanced' },
  { id: 'reaction_researcher', title: 'Reaction Researcher', description: 'Discover 50 reactions.', icon: 'Microscope', category: 'Advanced' },
  { id: 'lab_scientist', title: 'Lab Scientist', description: 'Complete 100 experiments.', icon: 'Beaker', category: 'Advanced' },
  { id: 'chemistry_scholar', title: 'Chemistry Scholar', description: 'Unlock 50 encyclopedia entries.', icon: 'GraduationCap', category: 'Advanced' },
  { id: 'element_collector', title: 'Element Collector', description: 'Discover 50 elements.', icon: 'Atom', category: 'Advanced' },
  { id: 'condition_controller', title: 'Condition Controller', description: 'Successfully complete experiments using different conditions.', icon: 'ThermometerSnowflake', category: 'Advanced' },
  { id: 'chemistry_expert', title: 'Chemistry Expert', description: 'Unlock 100 discoveries.', icon: 'Award', category: 'Advanced' },
  { id: 'master_chemist', title: 'Master Chemist', description: 'Complete 250 experiments.', icon: 'Trophy', category: 'Advanced' },
  { id: 'ultimate_researcher', title: 'Ultimate Researcher', description: 'Discover 100 different reactions.', icon: 'Crown', category: 'Advanced' },
  { id: 'laboratory_legend', title: 'Laboratory Legend', description: 'Unlock a large percentage of the game\'s discoveries.', icon: 'Star', category: 'Advanced' },

  // Fun
  { id: 'oops', title: 'Oops!', description: 'Attempt an invalid combination.', icon: 'AlertTriangle', category: 'Fun' },
  { id: 'try_again', title: 'Try Again', description: 'Get 5 “No Significant Reaction” results.', icon: 'RefreshCw', category: 'Fun' },
  { id: 'hot_stuff', title: 'Hot Stuff', description: 'Reach a high simulated temperature.', icon: 'Flame', category: 'Fun' },
  { id: 'ice_cold', title: 'Ice Cold', description: 'Reach a very low simulated temperature.', icon: 'Snowflake', category: 'Fun' },
  { id: 'mix_it_up', title: 'Mix It Up', description: 'Use the mixer 50 times.', icon: 'Dna', category: 'Fun' },
  { id: 'what_is_this', title: 'What Is This?', description: 'Search for 100 different substances.', icon: 'HelpCircle', category: 'Fun' },
  { id: 'messy_scientist', title: 'Messy Scientist', description: 'Perform 25 experiments without saving them.', icon: 'Trash2', category: 'Fun' },
  { id: 'discovery_moment', title: 'Discovery Moment', description: 'Discover something new.', icon: 'Lightbulb', category: 'Fun' },
  { id: 'safety_first_ach', title: 'Safety First', description: 'Open the Safety panel 25 times.', icon: 'Shield', category: 'Fun' },
];

export const missions: Mission[] = [
  // Beginner
  { id: 'm_welcome', title: 'Welcome to the Lab', description: 'Complete your first experiment.', rewardType: 'XP', rewardValue: 100, icon: 'Flag', category: 'Beginner' },
  { id: 'm_first_element', title: 'Find Your First Element', description: 'Search for and add one element to the tube.', rewardType: 'XP', rewardValue: 100, icon: 'Atom', category: 'Beginner' },
  { id: 'm_first_mix', title: 'First Mix', description: 'Add two substances and press MIX.', rewardType: 'XP', rewardValue: 150, icon: 'Beaker', category: 'Beginner' },
  { id: 'm_temp_test', title: 'Temperature Test', description: 'Change the temperature and observe the simulation.', rewardType: 'XP', rewardValue: 150, icon: 'Thermometer', category: 'Beginner' },
  { id: 'm_measure', title: 'Measure Carefully', description: 'Use the Quantity button and enter a valid amount.', rewardType: 'XP', rewardValue: 200, icon: 'Scale', category: 'Beginner' },

  // Intermediate
  { id: 'm_discover_new', title: 'Discover Something New', description: 'Unlock 5 discoveries.', rewardType: 'XP', rewardValue: 500, icon: 'BookOpen', category: 'Intermediate' },
  { id: 'm_reaction_research', title: 'Reaction Research', description: 'Successfully trigger 5 different simulated reactions.', rewardType: 'XP', rewardValue: 750, icon: 'Zap', category: 'Intermediate' },
  { id: 'm_three_states', title: 'Three States', description: 'Discover one solid, one liquid, and one gas.', rewardType: 'XP', rewardValue: 500, icon: 'Layers', category: 'Intermediate' },
  { id: 'm_explain_reaction', title: 'Explain the Reaction', description: 'Complete 10 reactions and read their automatic explanations.', rewardType: 'XP', rewardValue: 750, icon: 'Brain', category: 'Intermediate' },
  { id: 'm_safety_first', title: 'Safety First', description: 'Read 5 safety tips.', rewardType: 'XP', rewardValue: 500, icon: 'ShieldCheck', category: 'Intermediate' },

  // Advanced
  { id: 'm_chemical_explorer', title: 'Chemical Explorer', description: 'Discover 25 different substances.', rewardType: 'XP', rewardValue: 1500, icon: 'Compass', category: 'Advanced' },
  { id: 'm_reaction_scientist', title: 'Reaction Scientist', description: 'Discover 20 different reactions.', rewardType: 'XP', rewardValue: 2000, icon: 'Microscope', category: 'Advanced' },
  { id: 'm_perfect_quantity', title: 'Perfect Quantity', description: 'Complete an experiment using the required quantity.', rewardType: 'XP', rewardValue: 1500, icon: 'Target', category: 'Advanced' },
  { id: 'm_condition_master', title: 'Condition Master', description: 'Successfully complete experiments under 5 different simulated conditions.', rewardType: 'XP', rewardValue: 2000, icon: 'Sliders', category: 'Advanced' },
  { id: 'm_encyclopedia', title: 'Encyclopedia Builder', description: 'Unlock 50 entries in the Chemistry Encyclopedia.', rewardType: 'XP', rewardValue: 3000, icon: 'Library', category: 'Advanced' },

  // Special
  { id: 'm_the_chemist', title: 'The Chemist', description: 'Discover 50 substances and 25 reactions.', rewardType: 'Title', rewardValue: 'CHEMIST', icon: 'Medal', category: 'Special' },
  { id: 'm_lab_legend', title: 'Laboratory Legend', description: 'Complete 250 experiments and unlock 100 discoveries.', rewardType: 'Title', rewardValue: 'LABORATORY LEGEND', icon: 'Crown', category: 'Special' },
  { id: 'm_ultimate_discovery', title: 'Ultimate Discovery', description: 'Discover every available substance and reaction.', rewardType: 'Badge', rewardValue: 'ULTIMATE RESEARCHER Badge', icon: 'Diamond', category: 'Special' },
];

// Dynamically generate the 2.5k milestones
for (let i = 100; i <= 2500; i += 100) {
  achievements.push({
    id: `discovery_milestone_${i}`,
    title: `${i} Discoveries`,
    description: `Unlock ${i} total discoveries in the lab!`,
    icon: 'Trophy',
    category: 'Advanced'
  });
  
  missions.push({
    id: `m_discovery_milestone_${i}`,
    title: `The Journey to 2.5k: ${i}`,
    description: `Reach ${i} total discoveries.`,
    rewardType: 'Badge',
    rewardValue: `${i} Discoveries Badge`,
    icon: 'Award',
    category: 'Special'
  });
}
