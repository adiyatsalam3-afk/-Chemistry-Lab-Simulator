import fs from 'fs';

let content = fs.readFileSync('src/components/Notifications.tsx', 'utf-8');
content = content.replace(
  '{ notification: { id: string; message: string; icon: string }, onClose: () => void }',
  '{ notification: { id: string; message: string; icon: string }, onClose: () => void, key?: string | number }'
);
fs.writeFileSync('src/components/Notifications.tsx', content);
