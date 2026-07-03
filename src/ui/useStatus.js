import { useRef, useState } from 'react';

export function useStatus(ms = 1500) {
  const [status, setStatus] = useState('');
  const timer = useRef(0);
  function flash(text) {
    setStatus(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus(''), ms);
  }
  return [status, flash];
}
