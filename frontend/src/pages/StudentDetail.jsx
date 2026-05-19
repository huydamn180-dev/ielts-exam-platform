import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';

export default function StudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('admin_token');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [toggleMsg, setToggleMsg] = useState('');

  useEffect(() => {
    if (!token) { navigate('/admin'); return; }
    apiFetch(`/api/admin/student/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => { if (r.status === 401) { navigate('/admin'); } return r.json(); })
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  async function handleToggle() {
    setToggling(true);
    setToggleMsg('');
    try {
      const res = await apiFetch(`/api/admin/toggle-answers/${id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      setData(prev => ({ ...prev, show_answers: result.show_answers }));
      setToggleMsg(`Email re-sent ${result.show_answers ? 'with' : 'without'} correct answers.`);
    } catch (err) {
      setToggleMsg('Error: ' + err.message);
    } finally {
      setToggling(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center text-gray-500">
          <svg className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
          Loading student data…
        </div>
      </div>
    );
  }
  if (!data || data.error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <p className="text-red-600 mb-4">Student not found.</p>
          <Link to="/admin/dashboard" className="text-blue-600 underline text-sm">← Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  const graded = data.graded || {};
  const readingResults = graded.readingResults || {};
  const listeningResults = graded.listeningResults || {};
  const pct = Math.round(((data.totalScore || 0) / 80) * 100);

  const readingCorrect = Object.values(readingResults).filter(r => r.isCorrect).length;
  const listeningCorrect = Object.values(listeningResults).filter(r => r.isCorrect).length;

  function AnswerRow({ num, result }) {
    if (!result) {
      return (
        <tr className="border-b border-gray-100 bg-gray-50/50">
          <td className="px-4 py-2.5 text-gray-400 text-xs font-mono">Q{num}</td>
          <td className="px-4 py-2.5 text-gray-300 text-sm italic">no answer</td>
          <td className="px-4 py-2.5 text-center text-gray-300">—</td>
          <td className="px-4 py-2.5 text-gray-400 text-sm">—</td>
        </tr>
      );
    }
    const { student, correct, isCorrect } = result;
    return (
      <tr className={`border-b border-gray-100 transition-colors ${isCorrect ? 'hover:bg-green-50/30' : 'bg-red-50/60 hover:bg-red-50'}`}>
        <td className="px-4 py-2.5 text-gray-500 text-xs font-mono w-12">Q{num}</td>
        <td className="px-4 py-2.5 text-sm font-medium">
          {student
            ? <span className={isCorrect ? 'text-gray-800' : 'text-red-700'}>{student}</span>
            : <span className="text-gray-300 italic text-xs">blank</span>}
        </td>
        <td className="px-4 py-2.5 text-center text-base">
          {isCorrect
            ? <span className="text-green-600">✓</span>
            : <span className="text-red-500">✗</span>}
        </td>
        <td className="px-4 py-2.5 text-sm text-gray-600">{correct}</td>
      </tr>
    );
  }

  function SectionTable({ title, score, results, total }) {
    const correct = Object.values(results).filter(r => r.isCorrect).length;
    const pctSec = Math.round((score / total) * 100);
    const barColor = pctSec >= 70 ? 'bg-green-500' : pctSec >= 50 ? 'bg-yellow-500' : 'bg-red-500';
    return (
      <div className="bg-white rounded-xl border border-gray-200 shadow overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-gray-900">{title}</h2>
            <p className="text-xs text-gray-500 mt-0.5">{correct} correct, {total - correct} wrong</p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold text-[#2563b0]">{score}/{total}</span>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-24 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div className={`h-full ${barColor} rounded-full`} style={{ width: `${pctSec}%` }} />
              </div>
              <span className="text-xs text-gray-500">{pctSec}%</span>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50/80 border-b border-gray-200 text-xs text-left">
                <th className="px-4 py-2 text-gray-500 uppercase tracking-wide w-12">#</th>
                <th className="px-4 py-2 text-gray-500 uppercase tracking-wide">Student Answer</th>
                <th className="px-4 py-2 text-gray-500 uppercase tracking-wide text-center w-16">Result</th>
                <th className="px-4 py-2 text-gray-500 uppercase tracking-wide">Correct Answer</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: total }, (_, i) => (
                <AnswerRow key={i} num={i + 1} result={results[`q${i + 1}`]} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#1a3c6e] to-[#2563b0] text-white px-6 py-4 shadow-lg">
        <div className="max-w-5xl mx-auto flex items-center gap-4">
          <Link
            to="/admin/dashboard"
            className="flex items-center gap-1 text-blue-200 hover:text-white text-sm transition-colors"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Dashboard
          </Link>
          <div className="h-4 w-px bg-white/30" />
          <div className="flex-1">
            <h1 className="font-bold text-xl">{data.name}</h1>
            <p className="text-blue-200 text-sm">{data.email}</p>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-2xl font-bold">{data.totalScore ?? '—'}/80</p>
            <p className="text-blue-200 text-xs">{pct}% total score</p>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto p-6 space-y-5">

        {/* Student info + score summary */}
        <div className="grid sm:grid-cols-2 gap-4">
          {/* Student info */}
          <div className="bg-white rounded-xl border border-gray-200 shadow p-5">
            <h3 className="font-semibold text-gray-700 text-sm uppercase tracking-wide mb-3">Student Information</h3>
            <dl className="space-y-2 text-sm">
              {[
                { label: 'Full Name', value: data.name },
                { label: 'Email', value: data.email },
                { label: 'Date of Birth', value: data.dob || '—' },
                { label: 'Time Used', value: data.timeUsed || '—' },
                { label: 'Submitted', value: new Date(data.timestamp).toLocaleString('en-AU', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) },
              ].map(({ label, value }) => (
                <div key={label} className="flex gap-3">
                  <dt className="text-gray-500 w-28 flex-shrink-0">{label}</dt>
                  <dd className="font-medium text-gray-800">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Score summary */}
          <div className="bg-white rounded-xl border border-gray-200 shadow p-5">
            <h3 className="font-semibold text-gray-700 text-sm uppercase tracking-wide mb-3">Score Summary</h3>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="text-center bg-blue-50 rounded-lg p-3">
                <p className="text-2xl font-bold text-[#2563b0]">{data.totalScore ?? '—'}</p>
                <p className="text-gray-500 text-xs mt-0.5">Total /80</p>
              </div>
              <div className="text-center bg-green-50 rounded-lg p-3">
                <p className="text-2xl font-bold text-green-700">{data.readingScore ?? '—'}</p>
                <p className="text-gray-500 text-xs mt-0.5">Reading /40</p>
              </div>
              <div className="text-center bg-amber-50 rounded-lg p-3">
                <p className="text-2xl font-bold text-amber-700">{data.listeningScore ?? '—'}</p>
                <p className="text-gray-500 text-xs mt-0.5">Listening /40</p>
              </div>
            </div>

            {/* Email toggle */}
            <div className="border-t border-gray-100 pt-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Include answers in email:</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${data.show_answers ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {data.show_answers ? 'ON' : 'OFF'}
                </span>
              </div>
              <button
                onClick={handleToggle}
                disabled={toggling}
                className="w-full bg-[#2563b0] hover:bg-[#1a3c6e] text-white text-sm py-2 rounded-lg transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {toggling ? (
                  <>
                    <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Sending…
                  </>
                ) : 'Toggle & Re-send Email'}
              </button>
              {toggleMsg && (
                <p className={`text-xs mt-2 text-center ${toggleMsg.startsWith('Error') ? 'text-red-600' : 'text-green-600'}`}>
                  {toggleMsg}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Answer tables */}
        <SectionTable title="Reading Answers" score={data.readingScore ?? 0} results={readingResults} total={40} />
        <SectionTable title="Listening Answers" score={data.listeningScore ?? 0} results={listeningResults} total={40} />
      </div>
    </div>
  );
}
