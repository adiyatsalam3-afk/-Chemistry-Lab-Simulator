import { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useGameStore } from '../store/gameStore';
import * as Icons from 'lucide-react';

export default function Notifications() {
  const { notifications, removeNotification } = useGameStore();

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {notifications.map((notification) => (
          <NotificationItem 
            key={notification.id} 
            notification={notification} 
            onClose={() => removeNotification(notification.id)} 
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

function NotificationItem({ notification, onClose }: { notification: { id: string; message: string; icon: string }, onClose: () => void, key?: string | number }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const IconComponent = (Icons as any)[notification.icon] || Icons.Award;

  return (
    <motion.div
      initial={{ opacity: 0, x: 50, scale: 0.9 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 50, scale: 0.9 }}
      className="bg-slate-900 border border-slate-700 shadow-2xl rounded-xl p-4 flex items-center gap-3 pointer-events-auto"
    >
      <div className="text-blue-400">
        <IconComponent className="w-6 h-6" />
      </div>
      <div className="font-bold text-white text-sm tracking-wide">{notification.message}</div>
    </motion.div>
  );
}
