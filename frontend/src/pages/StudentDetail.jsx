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
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) { navigate('/admin'); return; }
    apiFetch(`/api/admin/student/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => { if (r.status === 401) navigate('/admin'); return r.json(); })
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  async function handleToggle() {
    setToggling(true);
    setMessage('');
    try {
      const res = await apiFetch(`/api/admin/toggle-answers/${id}`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json();
      setData(prev => ({ ...prev, show_answers: result.show_answers }));
      setMessage(`Email re-sent ${result.show_answers ? 'with' : 'without'} correct answers.`);
    } catch (err) {
      setMessage('Error: ' + err.message);
    } finally {
      setToggling(false);
    }
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-500">Loading…</div>;
  if (!data) return <div className="min-h-screen flex items-center justify-center text-red-600">Student not found.</div>;

  const graded = data.graded || {};
  const readingResults = graded.readingResults || {};
  const listeningResults = graded.listeningResults || {};
  const pct = Math.round(((data.totalScore || 0) / 80) * 100);

  function AnswerRow({ num, result }) {
    if (!result) return null;
    const { student, correct, isCorrect } = result;
    return (
      <tr className={`border-b border-gray-100 ${isCorrect ? '' : 'bg-red-50'}`}>
        <td className="px-3 py-2 text-gray-500 text-xs w-10">Q{num}</td>
        <td className="px-3 py-2 text-sm">
          {student || <span className="text-gray-400 italic">blank</span>}
        </td>
        <td className="px-3 py-2 text-center">
          {isCorrect
            ? <span className="text-green-600 font-bold">✓</span>
            : <span className="text-red-600 font-bold">✗</span>}
        </td>
        <td className="px-3 py-2 text-sm text-gray-700">{correct}</td>
      </tr>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-gradient-to-r from-[#1a3c6e] to-[#2563b0] text-white px-6 py-4 flex items-center gap-4 shadow-lg">
        <Link to="/admin/dashboard" className="text-blue-200 hover:text-white text-sm">← Dashboard</Link>
        <div className="flex-1">
          <h1 className="font-bold text-xl">{data.name}</h1>
          <p className="text-blue-200 text-sm">{data.email} · {data.dob}</p>
        </div>
      </header>

      <div className="max-w-5xl mx-auto p-6 space-y-6">
        {/* Score summary */}
        <div className="bg-white rounded-xl border border-gray-200 shadow p-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-[#2563b0]">{data.totalScore ?? '—'}/80</p>
              <p className="text-gray-500 text-sm">Total Score ({pct}%)</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-800">{data.readingScore ?? '—'}/40</p>
              <p className="text-gray-500 text-sm">Reading</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-800">{data.listeningScore ?? '—'}/40</p>
              <p className="text-gray-500 text-sm">Listening</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-800">{data.timeUsed || '—'}</p>
              <p className="text-gray-500 text-sm">Time Used</p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Answer email:</span>
              <span className={`text-sm font-semibold ${data.show_answers ? 'text-green-600' : 'text-gray-500'}`}>
                {data.show_answers ? 'Showing correct answers' : 'Without correct answers'}
              </span>
            </div>
            <button
              onClick={handleToggle}
              disabled={toggling}
              className="bg-[#2563b0] text-white text-sm px-4 py-1.5 rounded-lg hover:bg-[#1a3c6e] transition-colors disabled:opacity-60"
            >
              {toggling ? 'Sending…' : `Toggle & Re-send Email`}
            </button>
            {message && <p className="text-green-700 text-sm">{message}</p>}
          </div>
        </div>

        {/* Reading answers */}
        <div className="bg-white rounded-xl border border-gray-200 shadow overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h2 className="font-semibold text-gray-900">Reading — {data.readingScore}/40</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs text-left">
                  <th className="px-3 py-2 text-gray-600">#</th>
                  <th className="px-3 py-2 text-gray-600">Student Answer</th>
                  <th className="px-3 py-2 text-gray-600 text-center">Result</th>
                  <th className="px-3 py-2 text-gray-600">Correct Answer</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 40 }, (_, i) => (
                  <AnswerRow key={i} num={i + 1} result={readingResults[`q${i + 1}`]} />
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Listening answers */}
        <div className="bg-white rounded-xl border border-gray-200 shadow overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h2 className="font-semibold text-gray-900">Listening — {data.listeningScore}/40</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-xs text-left">
                  <th className="px-3 py-2 text-gray-600">#</th>
                  <th className="px-3 py-2 text-gray-600">Student Answer</th>
                  <th className="px-3 py-2 text-gray-600 text-center">Result</th>
                  <th className="px-3 py-2 text-gray-600">Correct Answer</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 40 }, (_, i) => (
                  <AnswerRow key={i} num={i + 1} result={listeningResults[`q${i + 1}`]} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
