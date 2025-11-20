import { useEffect, useRef } from 'react';

const useInactivityTimer = (onTimeout: () => void, timeoutInMinutes = 30) => {
  const timeoutId = useRef<number | null>(null);
  const timeoutDuration = timeoutInMinutes * 60 * 1000;

  const resetTimer = () => {
    if (timeoutId.current) {
      clearTimeout(timeoutId.current);
    }
    timeoutId.current = window.setTimeout(onTimeout, timeoutDuration);
  };

  useEffect(() => {
    const events = ['mousemove', 'keydown', 'mousedown', 'touchstart'];

    const handleActivity = () => {
      resetTimer();
    };

    // Set up event listeners to detect user activity
    events.forEach(event => {
      window.addEventListener(event, handleActivity);
    });

    // Initialize the timer
    resetTimer();

    // Cleanup function to remove event listeners and clear the timeout
    return () => {
      if (timeoutId.current) {
        clearTimeout(timeoutId.current);
      }
      events.forEach(event => {
        window.removeEventListener(event, handleActivity);
      });
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeoutInMinutes, onTimeout]);

  return null; // This hook does not render anything
};

export default useInactivityTimer;
