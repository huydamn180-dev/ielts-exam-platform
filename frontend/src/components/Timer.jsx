import { useEffect, useRef } from 'react';

export default function Timer({ secondsLeft, setSecondsLeft, onExpire, running = true }) {
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!running) {
      clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          onExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  let colorClass = 'timer-green';
  if (secondsLeft <= 600) colorClass = 'timer-red';
  else if (secondsLeft <= 1200) colorClass = 'timer-orange';

  return (
    <div className="flex items-center gap-2">
      <svg className="w-5 h-5 text-white opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span className={`text-xl font-mono font-bold ${colorClass}`}>{display}</span>
    </div>
  );
}
