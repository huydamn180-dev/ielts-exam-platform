export default function ProgressTracker({ answers, flagged, section, onJump, currentQ }) {
  const prefix = section === 'reading' ? 'reading_q' : 'listening_q';
  const total = 40;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-3">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-semibold text-gray-600 uppercase tracking-wide">
          {section === 'reading' ? 'Reading' : 'Listening'} Progress
        </span>
        <span className="text-xs text-gray-500">
          {Object.keys(answers).filter(k => k.startsWith(prefix) && answers[k] !== '').length}/{total}
        </span>
      </div>
      <div className="flex flex-wrap gap-1">
        {Array.from({ length: total }, (_, i) => {
          const key = `${prefix}${i + 1}`;
          const answered = answers[key] !== undefined && answers[key] !== '';
          const isFlagged = flagged.has(key);
          const isCurrent = currentQ === key;
          return (
            <button
              key={key}
              onClick={() => onJump(key)}
              title={`Q${i + 1}${isFlagged ? ' (flagged)' : ''}`}
              className={`w-7 h-7 rounded text-xs font-medium transition-all ${
                isCurrent
                  ? 'ring-2 ring-blue-500 ring-offset-1'
                  : ''
              } ${
                isFlagged
                  ? 'bg-amber-400 text-white'
                  : answered
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <div className="flex gap-3 mt-2 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-blue-500 inline-block" /> Answered
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-amber-400 inline-block" /> Flagged
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 rounded bg-gray-100 border inline-block" /> Empty
        </span>
      </div>
    </div>
  );
}
