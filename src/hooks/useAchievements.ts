import { useEffect } from 'react';
import { useGameStore } from '../store/gameStore';

export function useAchievements() {
  const { stats, unlockAchievement, completeMission } = useGameStore();

  useEffect(() => {
    // Check Achievements

    // Beginner
    if (stats.successfulReactions >= 1) {
      unlockAchievement('first_experiment');
      unlockAchievement('first_reaction');
    }
    if (stats.searchesPerformed >= 1) unlockAchievement('curious_mind');
    if (stats.elementsDiscovered.length >= 5) unlockAchievement('element_explorer');
    if (stats.solidsDiscovered.length >= 1 && stats.liquidsDiscovered.length >= 1 && stats.gasesDiscovered.length >= 1) {
      unlockAchievement('states_of_matter');
    }
    if (stats.liquidsDiscovered.length >= 5) unlockAchievement('liquid_explorer');
    if (stats.gasesDiscovered.length >= 5) unlockAchievement('gas_explorer');
    if (stats.solidsDiscovered.length >= 5) unlockAchievement('solid_explorer');
    if (stats.quantitySystemUsed) unlockAchievement('measure_it');
    if (stats.temperatureChanged) unlockAchievement('heat_up');

    // Intermediate
    if (stats.experimentsCompleted >= 10) unlockAchievement('lab_rookie');
    if (stats.reactionsDiscovered?.length >= 10) unlockAchievement('reaction_hunter');
    if (stats.discoveriesUnlocked >= 20) unlockAchievement('knowledge_seeker');
    if (stats.uniqueSubstancesSearched.length >= 50) unlockAchievement('search_master');
    // For precision_chemist, we'll assume it's true if quantitySystemUsed is true in an experiment
    if (stats.quantitySystemUsed && stats.experimentsCompleted >= 1) unlockAchievement('precision_chemist');
    if (stats.temperaturesUsed.length >= 5) unlockAchievement('temperature_master');
    if (stats.gasesDiscovered.length >= 10) unlockAchievement('gas_specialist');
    if (stats.liquidsDiscovered.length >= 10) unlockAchievement('liquid_specialist');
    if (stats.solidsDiscovered.length >= 10) unlockAchievement('solid_specialist');
    if (stats.reactionsExplanationsRead >= 25) unlockAchievement('why_did_it_react');

    // Advanced
    if (stats.compoundsDiscovered.length >= 25) unlockAchievement('compound_collector');
    if (stats.reactionsDiscovered?.length >= 50) unlockAchievement('reaction_researcher');
    if (stats.experimentsCompleted >= 100) unlockAchievement('lab_scientist');
    // we use discoveriesUnlocked as encyclopaedia entries
    if (stats.discoveriesUnlocked >= 50) unlockAchievement('chemistry_scholar');
    if (stats.elementsDiscovered.length >= 50) unlockAchievement('element_collector');
    if (stats.temperaturesUsed.length >= 2 && stats.experimentsCompleted >= 5) unlockAchievement('condition_controller');
    if (stats.discoveriesUnlocked >= 100) unlockAchievement('chemistry_expert');
    if (stats.experimentsCompleted >= 250) unlockAchievement('master_chemist');
    if (stats.reactionsDiscovered?.length >= 100) unlockAchievement('ultimate_researcher');
    if (stats.discoveriesUnlocked >= 50) unlockAchievement('laboratory_legend'); // simplified criteria

    // Fun
    if (stats.invalidCombinations >= 1) unlockAchievement('oops');
    if (stats.failedReactions >= 5) unlockAchievement('try_again');
    if (stats.maxTemperature >= 1000) unlockAchievement('hot_stuff');
    if (stats.minTemperature <= -50) unlockAchievement('ice_cold');
    if (stats.mixerUsed >= 50) unlockAchievement('mix_it_up');
    if (stats.uniqueSubstancesSearched.length >= 100) unlockAchievement('what_is_this');
    if (stats.experimentsWithoutSaving >= 25) unlockAchievement('messy_scientist');
    if (stats.discoveriesUnlocked >= 1) unlockAchievement('discovery_moment');
    if (stats.safetyPanelOpenedCount >= 25) unlockAchievement('safety_first_ach');

    // Dynamic Discovery Milestones (up to 2500)
    for (let i = 100; i <= 2500; i += 100) {
      if (stats.discoveriesUnlocked >= i) {
        unlockAchievement(`discovery_milestone_${i}`);
        completeMission(`m_discovery_milestone_${i}`, 'Badge', `${i} Discoveries Badge`);
      }
    }

    // Missions

    // Beginner
    if (stats.successfulReactions >= 1) completeMission('m_welcome', 'XP', 100);
    if (stats.tubeElementAdded) completeMission('m_first_element', 'XP', 100);
    if (stats.mixedTwoSubstances) completeMission('m_first_mix', 'XP', 150);
    if (stats.temperatureChanged) completeMission('m_temp_test', 'XP', 150);
    if (stats.quantitySystemUsed) completeMission('m_measure', 'XP', 200);

    // Intermediate
    if (stats.discoveriesUnlocked >= 5) completeMission('m_discover_new', 'XP', 500);
    if (stats.successfulReactions >= 5) completeMission('m_reaction_research', 'XP', 750);
    if (stats.solidsDiscovered.length >= 1 && stats.liquidsDiscovered.length >= 1 && stats.gasesDiscovered.length >= 1) {
      completeMission('m_three_states', 'XP', 500);
    }
    if (stats.reactionsExplanationsRead >= 10) completeMission('m_explain_reaction', 'XP', 750);
    if (stats.safetyPanelOpenedCount >= 5) completeMission('m_safety_first', 'XP', 500);

    // Advanced
    if (stats.elementsDiscovered.length + stats.compoundsDiscovered.length >= 25) completeMission('m_chemical_explorer', 'XP', 1500);
    if (stats.reactionsDiscovered?.length >= 20) completeMission('m_reaction_scientist', 'XP', 2000);
    if (stats.quantitySystemUsed && stats.experimentsCompleted >= 1) completeMission('m_perfect_quantity', 'XP', 1500);
    if (stats.temperaturesUsed.length >= 5) completeMission('m_condition_master', 'XP', 2000);
    if (stats.discoveriesUnlocked >= 50) completeMission('m_encyclopedia', 'XP', 3000);

    // Special
    if ((stats.elementsDiscovered.length + stats.compoundsDiscovered.length >= 50) && (stats.reactionsDiscovered?.length >= 25)) {
      completeMission('m_the_chemist', 'Title', 'CHEMIST');
    }
    if (stats.experimentsCompleted >= 250 && stats.discoveriesUnlocked >= 100) {
      completeMission('m_lab_legend', 'Title', 'LABORATORY LEGEND');
    }
    // Simplification for ultimate discovery
    if (stats.elementsDiscovered.length + stats.compoundsDiscovered.length >= 60 && stats.reactionsDiscovered?.length >= 50) {
      completeMission('m_ultimate_discovery', 'Badge', 'ULTIMATE RESEARCHER Badge');
    }

  }, [stats, unlockAchievement, completeMission]);
}
