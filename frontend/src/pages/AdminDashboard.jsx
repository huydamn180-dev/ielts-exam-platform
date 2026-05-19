import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';

const SORT_KEYS = { name: 'name', reading: 'readingScore', listening: 'listeningScore', total: 'totalScore', date: 'timestamp' };

export default function AdminDashboard() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const navigate = useNavigate();
  const token = localStorage.getItem('admin_token');
  const adminEmail = localStorage.getItem('admin_email');

  useEffect(() => {
    if (!token) { navigate('/admin'); return; }
    apiFetch('/api/admin/results', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => { if (r.status === 401) { navigate('/admin'); } return r.json(); })
      .then(data => { setResults(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  function logout() {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_email');
    navigate('/admin');
  }

  function toggleSort(key) {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  }

  const filtered = results
    .filter(r =>
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.email.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const field = SORT_KEYS[sortKey] || 'timestamp';
      const av = a[field] ?? '';
      const bv = b[field] ?? '';
      const cmp = typeof av === 'number' ? av - bv : String(av).localeCompare(String(bv));
      return sortDir === 'asc' ? cmp : -cmp;
    });

  // Summary stats
  const total = results.length;
  const avgTotal = total ? Math.round(results.reduce((s, r) => s + (r.totalScore || 0), 0) / total) : 0;
  const avgReading = total ? Math.round(results.reduce((s, r) => s + (r.readingScore || 0), 0) / total) : 0;
  const avgListening = total ? Math.round(results.reduce((s, r) => s + (r.listeningScore || 0), 0) / total) : 0;
  const highScore = total ? Math.max(...results.map(r => r.totalScore || 0)) : 0;

  function ScoreBadge({ score, max }) {
    const pct = (score / max) * 100;
    const cls = pct >= 70 ? 'bg-green-100 text-green-800' : pct >= 50 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800';
    return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cls}`}>{score}/{max}</span>;
  }

  function SortIcon({ col }) {
    if (sortKey !== col) return <span className="text-gray-300 ml-1">↕</span>;
    return <span className="text-blue-500 ml-1">{sortDir === 'asc' ? '↑' : '↓'}</span>;
  }

  function ThSort({ col, label, center }) {
    return (
      <th
        onClick={() => toggleSort(col)}
        className={`px-4 py-3 font-semibold text-gray-700 cursor-pointer hover:bg-gray-100 select-none ${center ? 'text-center' : ''}`}
      >
        {label}<SortIcon col={col} />
      </th>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#1a3c6e] to-[#2563b0] text-white px-6 py-4 shadow-lg">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="font-bold text-xl">IELTS Admin Dashboard</h1>
            <p className="text-blue-200 text-sm mt-0.5">
              Logged in as: <span className="text-white font-medium">{adminEmail}</span>
            </p>
          </div>
          <button
            onClick={logout}
            className="bg-white/20 hover:bg-white/30 text-white text-sm px-4 py-1.5 rounded-lg transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6 space-y-6">

        {/* Stats cards */}
        {!loading && !error && total > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Submissions', value: total, color: 'text-blue-600' },
              { label: 'Avg Total Score', value: `${avgTotal}/80`, color: 'text-purple-600' },
              { label: 'Avg Reading', value: `${avgReading}/40`, color: 'text-green-600' },
              { label: 'Avg Listening', value: `${avgListening}/40`, color: 'text-amber-600' },
            ].map(s => (
              <div key={s.label} className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 text-center">
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-gray-500 text-xs mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Search + count */}
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Student Results</h2>
            <p className="text-gray-500 text-sm">
              {filtered.length} of {total} submission{total !== 1 ? 's' : ''}
              {total > 0 && ` · Highest score: ${highScore}/80`}
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search by name or email…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full border border-gray-300 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow p-12 text-center text-gray-500">
            <svg className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Loading results…
          </div>
        ) : error ? (
          <div className="bg-white rounded-xl border border-red-200 shadow p-8 text-center text-red-600">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 shadow p-12 text-center text-gray-400">
            {search ? `No results matching "${search}"` : 'No submissions yet.'}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-left text-xs uppercase tracking-wide">
                    <ThSort col="name" label="Name" />
                    <th className="px-4 py-3 font-semibold text-gray-700">Email</th>
                    <ThSort col="reading" label="Reading" center />
                    <ThSort col="listening" label="Listening" center />
                    <ThSort col="total" label="Total" center />
                    <th className="px-4 py-3 font-semibold text-gray-700">Time Used</th>
                    <ThSort col="date" label="Date Submitted" />
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r, i) => (
                    <tr key={r.id} className={`border-b border-gray-100 hover:bg-blue-50/40 transition-colors ${i % 2 === 0 ? '' : 'bg-gray-50/50'}`}>
                      <td className="px-4 py-3 font-medium text-gray-900">{r.name}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{r.email}</td>
                      <td className="px-4 py-3 text-center"><ScoreBadge score={r.readingScore ?? 0} max={40} /></td>
                      <td className="px-4 py-3 text-center"><ScoreBadge score={r.listeningScore ?? 0} max={40} /></td>
                      <td className="px-4 py-3 text-center"><ScoreBadge score={r.totalScore ?? 0} max={80} /></td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{r.timeUsed || '—'}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">
                        {new Date(r.timestamp).toLocaleString('en-AU', {
                          day: '2-digit', month: 'short', year: 'numeric',
                          hour: '2-digit', minute: '2-digit',
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          to={`/admin/student/${r.id}`}
                          className="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 font-medium text-xs px-3 py-1.5 rounded-lg transition-colors"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
