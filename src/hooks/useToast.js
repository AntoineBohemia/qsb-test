import { useState, useRef, useCallback } from 'react';

export function useToast(duration = 2200) {
  const [message, setMessage] = useState(null);
  const timerRef = useRef();

  const fire = useCallback((msg) => {
    setMessage(msg);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setMessage(null), duration);
  }, [duration]);

  return { message, fire };
}
