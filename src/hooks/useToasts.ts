import { useCallback, useEffect, useRef, useState } from 'react';
import type { ToastMessage, ToastType } from '../types';
import { generateId } from '../utils/storage';

const AUTO_DISMISS_MS = 3800;

export function useToasts() {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => {
        const overflow = prev.length >= 4 ? prev.slice(0, prev.length - 3) : [];
        for (const oldToast of overflow) {
          const oldTimer = timersRef.current.get(oldToast.id);
          if (oldTimer) {
            clearTimeout(oldTimer);
            timersRef.current.delete(oldToast.id);
          }
        }
        return [...prev.slice(-3), { id, message, type }];
      });

      const timer = setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, AUTO_DISMISS_MS);

      timersRef.current.set(id, timer);
    },
    []
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  return { toasts, showToast, dismissToast };
}
