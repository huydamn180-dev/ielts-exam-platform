import { useState, useRef } from 'react';
import { apiFetch } from '../lib/api';
import Timer from '../components/Timer';
import AudioPlayer from '../components/AudioPlayer';
import ProgressTracker from '../components/ProgressTracker';
import QuestionRenderer from '../components/QuestionRenderer';
import { PASSAGES } from '../data/readingContent';
import { RECORDINGS } from '../data/listeningContent';

const SECTION_SECONDS = 60 * 60;

export default function ExamPage({ student, onSubmitted }) {
  const [section, setSection] = useState('reading');
  const [readingDone, setReadingDone] = useState(false);
  const [activePassage, setActivePassage] = useState(0);
  const [activeRecording, setActiveRecording] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState(new Set());
  const [readingSecondsLeft, setReadingSecondsLeft] = useState(SECTION_SECONDS);
  const [listeningSecondsLeft, setListeningSecondsLeft] = useState(SECTION_SECONDS);
  const [currentQ, setCurrentQ] = useState(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showFinishReadingModal, setShowFinishReadingModal] = useState(false);
  const [showReadingExpiredModal, setShowReadingExpiredModal] = useState(false);
  const [showMobilePassage, setShowMobilePassage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const startTime = useRef(Date.now());
  const questionRefs = useRef({});

  function handleAnswer(id, val) {
    setAnswers(prev => ({ ...prev, [id]: val }));
    setCurrentQ(id);
  }

  function handleFlag(id) {
    setFlagged(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function jumpTo(key) {
    setCurrentQ(key);
    const el = questionRefs.current[key];
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function getTimeUsed() {
    const elapsed = Math.floor((Date.now() - startTime.current) / 1000);
    const m = Math.floor(elapsed / 60);
    const s = elapsed % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function proceedToListening() {
    setReadingDone(true);
    setSection('listening');
    setShowFinishReadingModal(false);
    setShowReadingExpiredModal(false);
  }

  function onReadingTimerExpire() {
    setShowReadingExpiredModal(true);
  }

  function onListeningTimerExpire() {
    doSubmit();
  }

  async function doSubmit() {
    setSubmitting(true);
    setSubmitError('');
    setShowSubmitModal(false);
    try {
      const res = await apiFetch('/api/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: student.name,
          email: student.email,
          dob: student.dob,
          answers,
          timeUsed: getTimeUsed(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');
      onSubmitted(data);
    } catch (err) {
      setSubmitError(err.message);
      setSubmitting(false);
    }
  }

  const answeredReading = Object.keys(answers).filter(k => k.startsWith('reading_') && answers[k] !== '').length;
  const answeredListening = Object.keys(answers).filter(k => k.startsWith('listening_') && answers[k] !== '').length;

  function renderPassageQuestions(passage) {
    let qNum = passage.id === 1 ? 1 : passage.id === 2 ? 14 : 27;
    return passage.questions.map((group, gi) => (
      <div key={gi} className="mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <p className="font-semibold text-blue-900 text-sm">{group.section}</p>
          <p className="text-blue-800 text-sm mt-1">{group.instruction}</p>
          {group.headings && (
            <ul className="mt-2 text-xs text-blue-700 space-y-0.5">
              {group.headings.map(h => <li key={h}>{h}</li>)}
            </ul>
          )}
          {group.matchOptions && (
            <ul className="mt-2 text-xs text-blue-700 space-y-0.5">
              {group.matchOptions.map(o => <li key={o}>{o}</li>)}
            </ul>
          )}
        </div>
        {group.items.map(item => {
          const q = qNum++;
          return (
            <div key={item.id} ref={el => questionRefs.current[item.id] = el}>
              <QuestionRenderer
                item={item}
                answers={answers}
                onChange={handleAnswer}
                flagged={flagged}
                onFlag={handleFlag}
                questionNumber={q}
                matchValues={group.matchValues}
                matchOptions={group.matchOptions}
              />
            </div>
          );
        })}
      </div>
    ));
  }

  function renderRecordingQuestions(recording) {
    let qNum = (recording.id - 1) * 10 + 1;
    return recording.questions.map((group, gi) => (
      <div key={gi} className="mb-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <p className="font-semibold text-blue-900 text-sm">{group.section}</p>
          <p className="text-blue-800 text-sm mt-1">{group.instruction}</p>
          {group.matchOptions && (
            <ul className="mt-2 text-xs text-blue-700 space-y-0.5">
              {group.matchOptions.map(o => <li key={o}>{o}</li>)}
            </ul>
          )}
          {group.formTitle && (
            <p className="mt-1 font-bold text-blue-900 text-center">{group.formTitle}</p>
          )}
        </div>
        {group.items.map(item => {
          const q = qNum++;
          return (
            <div key={item.id} ref={el => questionRefs.current[item.id] = el}>
              <QuestionRenderer
                item={item}
                answers={answers}
                onChange={handleAnswer}
                flagged={flagged}
                onFlag={handleFlag}
                questionNumber={q}
                matchValues={group.matchValues}
                matchOptions={group.matchOptions}
              />
            </div>
          );
        })}
      </div>
    ));
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#1a3c6e] to-[#2563b0] text-white px-4 py-3 flex items-center justify-between flex-shrink-0 shadow-lg">
        <div>
          <h1 className="font-bold text-lg leading-tight">IELTS Test Platform</h1>
          <p className="text-blue-200 text-xs">{student.name}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-blue-200 text-xs mb-0.5">
              {section === 'reading' ? 'Reading' : 'Listening'}
            </p>
            {section === 'reading' ? (
              <Timer
                secondsLeft={readingSecondsLeft}
                setSecondsLeft={setReadingSecondsLeft}
                onExpire={onReadingTimerExpire}
                running={!readingDone}
              />
            ) : (
              <Timer
                secondsLeft={listeningSecondsLeft}
                setSecondsLeft={setListeningSecondsLeft}
                onExpire={onListeningTimerExpire}
                running={readingDone}
              />
            )}
          </div>
          {section === 'reading' && !readingDone ? (
            <button
              onClick={() => setShowFinishReadingModal(true)}
              className="bg-white text-[#2563b0] font-semibold px-4 py-1.5 rounded-lg text-sm hover:bg-blue-50 transition-colors"
            >
              Finish Reading →
            </button>
          ) : (
            <button
              onClick={() => setShowSubmitModal(true)}
              className="bg-white text-[#2563b0] font-semibold px-4 py-1.5 rounded-lg text-sm hover:bg-blue-50 transition-colors"
            >
              Submit
            </button>
          )}
        </div>
      </header>

      {/* Section tabs */}
      <div className="bg-white border-b border-gray-200 px-4 flex items-center gap-1 py-2">
        <div className={`px-4 py-1.5 rounded-lg text-sm font-medium ${
          section === 'reading' ? 'bg-[#2563b0] text-white' : 'text-gray-400 bg-gray-100'
        }`}>
          Reading ({answeredReading}/40)
          {readingDone && <span className="ml-1 text-xs">✓</span>}
        </div>
        <div className={`px-4 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1 ${
          section === 'listening' ? 'bg-[#2563b0] text-white' : readingDone ? 'text-gray-600 bg-gray-100' : 'text-gray-300 bg-gray-50'
        }`}>
          Listening ({answeredListening}/40)
          {!readingDone && <span className="text-xs ml-1">🔒</span>}
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {section === 'reading' ? (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Passage tabs */}
            <div className="bg-white border-b border-gray-200 px-4 flex items-center gap-1 py-1.5">
              {PASSAGES.map((p, i) => (
                <button
                  key={p.id}
                  onClick={() => setActivePassage(i)}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    activePassage === i ? 'bg-blue-100 text-blue-700' : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  {p.title.split(':')[0]}
                </button>
              ))}
              <button
                onClick={() => setShowMobilePassage(p => !p)}
                className="ml-auto md:hidden text-xs text-blue-600 underline"
              >
                {showMobilePassage ? 'Show Questions' : 'Show Passage'}
              </button>
            </div>
            <div className="flex-1 flex overflow-hidden gap-0">
              <div className={`${showMobilePassage ? 'flex' : 'hidden'} md:flex flex-1 flex-col overflow-hidden border-r border-gray-200`}>
                <div className="flex-1 overflow-y-auto scroll-panel p-4 bg-white">
                  <h2 className="text-base font-bold text-gray-900 mb-4">{PASSAGES[activePassage].title}</h2>
                  <div
                    className="passage-text text-sm text-gray-700 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: PASSAGES[activePassage].content }}
                  />
                </div>
              </div>
              <div className={`${showMobilePassage ? 'hidden' : 'flex'} md:flex flex-col w-full md:w-[480px] lg:w-[520px] flex-shrink-0 overflow-hidden`}>
                <div className="p-3 border-b border-gray-200 bg-gray-50">
                  <ProgressTracker
                    answers={answers}
                    flagged={flagged}
                    section="reading"
                    onJump={jumpTo}
                    currentQ={currentQ}
                  />
                </div>
                <div className="flex-1 overflow-y-auto scroll-panel p-4 bg-white">
                  {renderPassageQuestions(PASSAGES[activePassage])}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex overflow-hidden">
            <div className="hidden md:flex flex-col w-48 border-r border-gray-200 bg-gray-50 overflow-y-auto">
              {RECORDINGS.map((r, i) => (
                <button
                  key={r.id}
                  onClick={() => setActiveRecording(i)}
                  className={`text-left px-3 py-3 text-xs font-medium border-b border-gray-200 transition-colors ${
                    activeRecording === i ? 'bg-blue-50 text-blue-700 border-l-2 border-l-blue-500' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {r.title}
                </button>
              ))}
            </div>
            <div className="flex md:hidden bg-white border-b border-gray-200 px-2 py-1 gap-1 flex-shrink-0 overflow-x-auto w-full fixed top-[100px]">
              {RECORDINGS.map((r, i) => (
                <button
                  key={r.id}
                  onClick={() => setActiveRecording(i)}
                  className={`flex-shrink-0 px-3 py-1 rounded text-xs font-medium ${
                    activeRecording === i ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  Rec {i + 1}
                </button>
              ))}
            </div>
            <div className="flex-1 flex flex-col overflow-hidden">
              <div className="p-3 border-b border-gray-200 bg-gray-50">
                <div className="mb-3">
                  <AudioPlayer src={RECORDINGS[activeRecording].audioSrc} title={RECORDINGS[activeRecording].title} />
                </div>
                <ProgressTracker
                  answers={answers}
                  flagged={flagged}
                  section="listening"
                  onJump={jumpTo}
                  currentQ={currentQ}
                />
              </div>
              <div className="flex-1 overflow-y-auto scroll-panel p-4 bg-white">
                <p className="text-xs text-gray-500 mb-4">{RECORDINGS[activeRecording].description}</p>
                {renderRecordingQuestions(RECORDINGS[activeRecording])}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Finish Reading confirmation modal */}
      {showFinishReadingModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Finish Reading?</h2>
            <p className="text-gray-600 text-sm mb-1">
              You have answered <strong>{answeredReading}/40</strong> reading questions.
            </p>
            <p className="text-amber-700 text-sm bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-4">
              You cannot return to Reading once you proceed. Your remaining reading time will not carry over.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowFinishReadingModal(false)}
                className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Keep Reading
              </button>
              <button
                onClick={proceedToListening}
                className="flex-1 bg-[#2563b0] text-white py-2 rounded-lg font-medium hover:bg-[#1a3c6e] transition-colors"
              >
                Proceed to Listening →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reading time expired modal */}
      {showReadingExpiredModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="text-4xl mb-3">⏰</div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Reading Time is Up!</h2>
            <p className="text-gray-600 text-sm mb-4">
              Your 60-minute reading time has ended. You will now proceed to the Listening section.
            </p>
            <button
              onClick={proceedToListening}
              className="w-full bg-[#2563b0] text-white py-2 rounded-lg font-medium hover:bg-[#1a3c6e] transition-colors"
            >
              Start Listening →
            </button>
          </div>
        </div>
      )}

      {/* Submit modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Submit Test?</h2>
            <p className="text-gray-600 text-sm mb-4">
              You have answered <strong>{answeredReading}/40</strong> reading and{' '}
              <strong>{answeredListening}/40</strong> listening questions.
              {(answeredReading < 40 || answeredListening < 40) && (
                <span className="text-amber-600"> Some questions are unanswered.</span>
              )}
            </p>
            {submitError && (
              <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg p-2 mb-3">{submitError}</p>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => setShowSubmitModal(false)}
                disabled={submitting}
                className="flex-1 border border-gray-300 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Continue Test
              </button>
              <button
                onClick={doSubmit}
                disabled={submitting}
                className="flex-1 bg-[#2563b0] text-white py-2 rounded-lg font-medium hover:bg-[#1a3c6e] transition-colors disabled:opacity-60"
              >
                {submitting ? 'Submitting…' : 'Submit Now'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
