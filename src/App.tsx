import { useEffect, useRef } from 'react';
import StartupAnimation from './components/StartupAnimation';
import MainMenu from './components/MainMenu';
import Laboratory from './components/Laboratory';
import Discoveries from './components/Discoveries';
import Assistant from './components/Assistant';
import Safety from './components/Safety';
import ElementsDatabase from './components/ElementsDatabase';
import Missions from './components/Missions';
import Notifications from './components/Notifications';
import Settings from './components/Settings';
import { useGameStore } from './store/gameStore';
import { useAchievements } from './hooks/useAchievements';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

// Debounce helper for syncing
export default function App() {
  const view = useGameStore((state) => state.view);
  const setUserId = useGameStore((state) => state.setUserId);
  const userId = useGameStore((state) => state.userId);
  
  const score = useGameStore((state) => state.score);
  const stats = useGameStore((state) => state.stats);
  const discoveries = useGameStore((state) => state.discoveries);
  const settings = useGameStore((state) => state.settings);
  
  useAchievements();

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUserId(user.uid);
        // Load initial data
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            const data = userDoc.data();
            useGameStore.setState({
              score: data.score ?? 0,
              stats: data.stats ?? useGameStore.getState().stats,
              discoveries: data.discoveries ?? [],
              settings: data.settings ?? useGameStore.getState().settings
            });
          }
        } catch (error) {
          console.error('Error fetching user data', error);
        }
      } else {
        setUserId(null);
      }
    });
    return () => unsubscribe();
  }, [setUserId]);

  // Sync state to Firestore on changes
  useEffect(() => {
    if (!userId) return;

    const timer = setTimeout(() => {
      setDoc(doc(db, 'users', userId), {
        score,
        stats,
        discoveries,
        settings,
        updatedAt: new Date()
      }, { merge: true }).catch(console.error);
    }, 2000); // Debounce for 2 seconds

    return () => clearTimeout(timer);
  }, [userId, score, stats, discoveries, settings]);

  return (
    <>
      <Notifications />
      {view === 'startup' && <StartupAnimation />}
      {view === 'menu' && <MainMenu />}
      {view === 'laboratory' && <Laboratory />}
      {view === 'discoveries' && <Discoveries />}
      {view === 'assistant' && <Assistant />}
      {view === 'safety' && <Safety />}
      {view === 'elements' && <ElementsDatabase />}
      {view === 'missions' && <Missions />}
      {view === 'settings' && <Settings />}
    </>
  );
}
