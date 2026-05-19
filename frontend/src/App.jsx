import { Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import RegisterModal from './pages/RegisterModal';
import ExamPage from './pages/ExamPage';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import StudentDetail from './pages/StudentDetail';

function ExamFlow() {
  const [phase, setPhase] = useState('register'); // 'register' | 'exam' | 'done'
  const [student, setStudent] = useState(null);
  const [result, setResult] = useState(null);

  if (phase === 'register') {
    return (
      <>
        <div className="min-h-screen bg-gradient-to-br from-[#1a3c6e] to-[#2563b0] flex items-center justify-center">
          <div className="text-white text-center">
            <h1 className="text-4xl font-bold">IELTS Test Platform</h1>
            <p className="mt-2 text-blue-200">Professional English Language Testing</p>
          </div>
        </div>
        <RegisterModal onRegister={info => { setStudent(info); setPhase('exam'); }} />
      </>
    );
  }

  if (phase === 'exam') {
    return (
      <ExamPage
        student={student}
        onSubmitted={data => { setResult(data); setPhase('done'); }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a3c6e] to-[#2563b0] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Test Submitted!</h2>
        <p className="text-gray-600 mb-4">
          Your answers have been recorded and sent to your teacher for review.
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800">
          <p>Your teacher will contact you with feedback.</p>
          <p className="mt-1 text-blue-600 font-medium">You may now close this window.</p>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ExamFlow />} />
      <Route path="/admin" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/student/:id" element={<StudentDetail />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
