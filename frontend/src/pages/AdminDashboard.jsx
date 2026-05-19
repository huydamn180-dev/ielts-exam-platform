import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { apiFetch } from '../lib/api';

export default function AdminDashboard() {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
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

  const filtered = results.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.email.toLowerCase().includes(search.toLowerCase())
  );

  function badge(score, max) {
    const pct = (score / max) * 100;
    const cls = pct >= 70 ? 'bg-green-100 text-green-800' : pct >= 50 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800';
    return <span className={`px-2 py-0.5 rounded text-xs font-semibold ${cls}`}>{score}/{max}</span>;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-gradient-to-r from-[#1a3c6e] to-[#2563b0] text-white px-6 py-4 flex items-center justify-between shadow-lg">
        <div>
          <h1 className="font-bold text-xl">Admin Dashboard</h1>
          <p className="text-blue-200 text-sm">{adminEmail}</p>
        </div>
        <button onClick={logout} className="bg-white/20 hover:bg-white/30 text-white text-sm px-4 py-1.5 rounded-lg transition-colors">
          Logout
        </button>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        <div className="flex flex-col sm:flex-row gap-4 mb-6 items-start sm:items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Student Results</h2>
            <p className="text-gray-500 text-sm">{results.length} submission{results.length !== 1 ? 's' : ''}</p>
          </div>
          <input
            type="text"
            placeholder="Search by name or email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 w-full sm:w-64"
          />
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500">Loading results…</div>
        ) : error ? (
          <div className="text-center py-12 text-red-600">{error}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-gray-400">No results found.</div>
        ) : (
          <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-left">
                    <th className="px-4 py-3 font-semibold text-gray-700">Name</th>
                    <th className="px-4 py-3 font-semibold text-gray-700">Email</th>
                    <th className="px-4 py-3 font-semibold text-gray-700 text-center">Reading</th>
                    <th className="px-4 py-3 font-semibold text-gray-700 text-center">Listening</th>
                    <th className="px-4 py-3 font-semibold text-gray-700 text-center">Total</th>
                    <th className="px-4 py-3 font-semibold text-gray-700">Time Used</th>
                    <th className="px-4 py-3 font-semibold text-gray-700">Date</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(r => (
                    <tr key={r.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">{r.name}</td>
                      <td className="px-4 py-3 text-gray-600">{r.email}</td>
                      <td className="px-4 py-3 text-center">{badge(r.readingScore, 40)}</td>
                      <td className="px-4 py-3 text-center">{badge(r.listeningScore, 40)}</td>
                      <td className="px-4 py-3 text-center">{badge(r.totalScore, 80)}</td>
                      <td className="px-4 py-3 text-gray-600">{r.timeUsed || '—'}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {new Date(r.timestamp).toLocaleDateString('en-AU', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          to={`/admin/student/${r.id}`}
                          className="text-blue-600 hover:text-blue-800 font-medium text-xs"
                        >
                          View →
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
