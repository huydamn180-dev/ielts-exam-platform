const HEADING_OPTIONS = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix'];

export default function QuestionRenderer({
  item,
  answers,
  onChange,
  flagged,
  onFlag,
  questionNumber,
  matchValues,
  matchOptions,
}) {
  const value = answers[item.id] || '';
  const isFlagged = flagged.has(item.id);

  function Flag() {
    return (
      <button
        onClick={() => onFlag(item.id)}
        title={isFlagged ? 'Remove flag' : 'Flag question'}
        className={`ml-1 flex-shrink-0 text-xs px-1.5 py-0.5 rounded border transition-colors ${
          isFlagged
            ? 'bg-amber-400 text-white border-amber-400'
            : 'border-gray-300 text-gray-400 hover:border-amber-400 hover:text-amber-500'
        }`}
      >
        ⚑
      </button>
    );
  }

  function QNum() {
    return <span className="text-blue-600 font-semibold mr-2 flex-shrink-0">{questionNumber}.</span>;
  }

  // Matching headings (i-ix)
  if (item.type === 'matching-headings') {
    return (
      <div className="flex items-center gap-2 py-2 border-b border-gray-50">
        <QNum />
        <span className="text-gray-700 flex-1 text-sm">{item.label}</span>
        <select
          value={value}
          onChange={e => onChange(item.id, e.target.value)}
          className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-500 w-20 flex-shrink-0"
        >
          <option value="">—</option>
          {HEADING_OPTIONS.map(o => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
        <Flag />
      </div>
    );
  }

  // True / False / Not Given
  if (item.type === 'tfng') {
    return (
      <div className="py-2 border-b border-gray-50">
        <div className="flex items-start gap-2">
          <QNum />
          <span className="text-gray-700 flex-1 text-sm">{item.label}</span>
          <Flag />
        </div>
        <div className="flex flex-wrap gap-3 mt-2 ml-6">
          {['TRUE', 'FALSE', 'NOT GIVEN'].map(opt => (
            <label key={opt} className="flex items-center gap-1 cursor-pointer">
              <input
                type="radio"
                name={item.id}
                value={opt}
                checked={value === opt}
                onChange={() => onChange(item.id, opt)}
                className="accent-blue-600"
              />
              <span className="text-sm font-medium">{opt}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  // Matching with dropdown (dates, people, location, generic)
  if (item.type === 'matching-dates' || item.type === 'matching-people' || item.type === 'matching-location') {
    const opts = matchValues || [];
    const labels = matchOptions || [];
    return (
      <div className="flex items-center gap-2 py-2 border-b border-gray-50">
        <QNum />
        <span className="text-gray-700 flex-1 text-sm">{item.label}</span>
        <select
          value={value}
          onChange={e => onChange(item.id, e.target.value)}
          className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-500 w-28 flex-shrink-0"
        >
          <option value="">—</option>
          {opts.map((v, idx) => (
            <option key={v} value={v}>{v}{labels[idx] ? ` (${labels[idx].split('–')[0].trim()})` : ''}</option>
          ))}
        </select>
        <Flag />
      </div>
    );
  }

  // Multiple choice (radio A/B/C)
  if (item.type === 'multiple-choice') {
    return (
      <div className="py-2 border-b border-gray-50">
        <div className="flex items-start gap-2">
          <QNum />
          <span className="text-gray-700 flex-1 text-sm font-medium">{item.label}</span>
          <Flag />
        </div>
        <div className="flex flex-col gap-1 mt-2 ml-6">
          {(item.options || []).map(opt => (
            <label key={opt.value} className="flex items-start gap-2 cursor-pointer hover:bg-blue-50 rounded p-1 transition-colors">
              <input
                type="radio"
                name={item.id}
                value={opt.value}
                checked={value === opt.value}
                onChange={() => onChange(item.id, opt.value)}
                className="accent-blue-600 mt-0.5"
              />
              <span className="text-sm">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>
    );
  }

  // Short answer (text input) — default
  return (
    <div className="flex items-center gap-2 py-2 border-b border-gray-50">
      <QNum />
      <span className="text-gray-700 flex-1 text-sm">{item.label}</span>
      <input
        type="text"
        value={value}
        onChange={e => onChange(item.id, e.target.value)}
        className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:border-blue-500 w-40 flex-shrink-0"
        placeholder="Answer…"
      />
      <Flag />
    </div>
  );
}
