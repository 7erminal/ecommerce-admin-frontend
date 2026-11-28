import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { recordActivity } from './session';

export function ActivityTracking() {
  const location = useLocation();
  useEffect(() => { recordActivity(); }, [location]);
  useEffect(() => {
    let lastRecorded = 0;
    const onActivity = () => {
      const now = Date.now();
      if (now - lastRecorded >= 1000) {
        lastRecorded = now;
        recordActivity();
      }
    };
    window.addEventListener('click', onActivity, { passive: true });
    window.addEventListener('keydown', onActivity, { passive: true });
    return () => {
      window.removeEventListener('click', onActivity);
      window.removeEventListener('keydown', onActivity);
    };
  }, []);
  return null;
}
