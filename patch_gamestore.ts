import fs from 'fs';

const filePath = 'src/store/gameStore.ts';
let content = fs.readFileSync(filePath, 'utf-8');

if (!content.includes('userId: string | null;')) {
  content = content.replace(
    'interface GameState {',
    'interface GameState {\n  userId: string | null;\n  setUserId: (id: string | null) => void;'
  );
  
  content = content.replace(
    'export const useGameStore = create<GameState>((set) => ({',
    'export const useGameStore = create<GameState>((set) => ({\n  userId: null,\n  setUserId: (userId) => set({ userId }),'
  );
  
  fs.writeFileSync(filePath, content);
  console.log('patched gameStore.ts successfully');
} else {
  console.log('already patched');
}
