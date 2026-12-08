import fs from 'fs';

// Fix App.tsx
let appContent = fs.readFileSync('src/App.tsx', 'utf-8');
appContent = appContent.replace(/function useDebounce[\s\S]*?return value;\n}\n\n\/\/ Actually, let's just use useEffect and a timeout inside App\n\n/, '');
fs.writeFileSync('src/App.tsx', appContent);

// Fix AuthModal.tsx
let authModalContent = fs.readFileSync('src/components/AuthModal.tsx', 'utf-8');
authModalContent = authModalContent.replace(/React\.FormEvent/g, 'FormEvent');
authModalContent = authModalContent.replace(/import \{ useState \}/, 'import { useState, FormEvent }');
fs.writeFileSync('src/components/AuthModal.tsx', authModalContent);

// Fix gameStore.ts
let storeContent = fs.readFileSync('src/store/gameStore.ts', 'utf-8');
if (!storeContent.includes('experimentsWithoutSaving: number;')) {
  storeContent = storeContent.replace(
    'reactionsExplanationsRead: number;',
    'reactionsExplanationsRead: number;\n  experimentsWithoutSaving: number;'
  );
  storeContent = storeContent.replace(
    'reactionsExplanationsRead: 0,',
    'reactionsExplanationsRead: 0,\n    experimentsWithoutSaving: 0,'
  );
  fs.writeFileSync('src/store/gameStore.ts', storeContent);
}

// Fix Notifications.tsx
// Usually passing key directly is fine, but maybe NotificationItem was defined with `key` explicitly in props but missing from type? Or maybe it's missing from the type? Wait, in React 19, `key` cannot be destructured, but passing it is always fine. Let's see what the error says:
// `Type '{ key: string; ... }' is not assignable to type '{ notification: ...; onClose: ... }'` 
// Actually if it's a function component it might be typed as `(props: { ... })` and TS might complain if you pass `key` when it's not in the `Props` interface and you aren't using `React.FC`. Wait, `key` is allowed on all JSX elements natively. Wait! Sometimes if we import `NotificationItem` and it's not a proper JSX Element type or we pass `key`?
