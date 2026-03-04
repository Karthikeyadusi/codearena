import { useState, useEffect } from "react";
import Header from "./components/Header";
import CodeEditor from "./components/CodeEditor";
import ProblemPanel from "./components/ProblemPanel";
import ResultsModal from "./components/ResultsModal";
import RegisterPage from "./components/RegisterPage";
import LoginPage from "./components/LoginPage";
import { fetchQuestion, fetchPuzzleInput, submitAnswer } from "./services/api";
import { getLoggedInUser, logoutUser, saveSubmission } from "./services/auth";
import { QUESTIONS } from "./services/questions";

// ─── Constants ───────────────────────────────────────────────────────────────
const USER_ID = "user_42";
const TIMER_DURATION = 60 * 60;

// ─── App Views ────────────────────────────────────────────────────────────────
// "register" | "login" | "dashboard"
// ─────────────────────────────────────────────────────────────────────────────

export default function App() {
  // ── Auth state ──────────────────────────────────────────────────────────────
  // Determine initial view: if a user is already logged in, show dashboard
  const [view, setView] = useState(() => {
    return getLoggedInUser() ? "dashboard" : "login";
  });
  const [loggedInUser, setLoggedInUser] = useState(() => getLoggedInUser());

  // ── Question navigation state ────────────────────────────────────────────────
  // questionIndex tracks which question in the QUESTIONS bank we're on
  const [questionIndex, setQuestionIndex] = useState(0);

  // ── Challenge data state ─────────────────────────────────────────────────────
  const [question, setQuestion] = useState(null);
  const [puzzleInput, setPuzzleInput] = useState("");
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("python");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [executionOutput, setExecutionOutput] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);

  // ── Answer / submission state ────────────────────────────────────────────────
  const [answer, setAnswer] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultsModal, setResultsModal] = useState(null);

  // ── Timer state ──────────────────────────────────────────────────────────────
  const [timeLeft, setTimeLeft] = useState(TIMER_DURATION);
  const [challengeEnded, setChallengeEnded] = useState(false);

  // ── Load question data whenever questionIndex changes ────────────────────────
  useEffect(() => {
    if (view !== "dashboard") return;

    const currentQ = QUESTIONS[questionIndex];
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [qData, pInput] = await Promise.all([
          fetchQuestion(currentQ.id),
          fetchPuzzleInput(currentQ.id, USER_ID),
        ]);
        setQuestion(qData);
        setPuzzleInput(pInput);
      } catch (err) {
        setError(err.message || "Failed to load challenge data.");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [questionIndex, view]);

  // ── Countdown timer (only runs on dashboard) ─────────────────────────────────
  useEffect(() => {
    if (view !== "dashboard") return;
    if (timeLeft <= 0) { setChallengeEnded(true); return; }

    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { setChallengeEnded(true); clearInterval(interval); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [view]);

  // ── Handle answer submission ──────────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!answer.trim() || challengeEnded || isSubmitting) return;

    // Show confirmation alert as required
    alert("Answer Submitted");

    // Save locally to localStorage
    saveSubmission({
      userName: loggedInUser?.name || USER_ID,
      questionIndex,
      answer: answer.trim(),
    });

    try {
      setIsSubmitting(true);
      const currentQ = QUESTIONS[questionIndex];
      const result = await submitAnswer({
        userId: USER_ID,
        questionId: currentQ.id,
        answer: answer.trim(),
      });
      setResultsModal(result);
    } catch (err) {
      setResultsModal({ error: err.message || "Submission failed." });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Handle Next question button ───────────────────────────────────────────────
  const handleNext = () => {
    if (questionIndex < QUESTIONS.length - 1) {
      setQuestionIndex((i) => i + 1); // advance index
      setAnswer("");                   // reset answer field
      setExecutionOutput(null);        // clear execution output
    }
  };

  const isLastQuestion = questionIndex === QUESTIONS.length - 1;

  // ── Handle Logout ─────────────────────────────────────────────────────────────
  const handleLogout = () => {
    logoutUser();            // clear localStorage session
    setLoggedInUser(null);
    setView("login");        // redirect to login
  };

  // ── Auth success handlers ─────────────────────────────────────────────────────
  const handleRegisterSuccess = () => setView("login");

  const handleLoginSuccess = (user) => {
    setLoggedInUser(user);
    setView("dashboard");
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────────

  // Show Register page
  if (view === "register") {
    return <RegisterPage onSuccess={handleRegisterSuccess} />;
  }

  // Show Login page (also shown if user is not logged in)
  if (view === "login") {
    return (
      <LoginPage
        onSuccess={handleLoginSuccess}
        onRegister={() => setView("register")}
      />
    );
  }

  // ── Main Dashboard (protected — only shown when logged in) ────────────────────
  const displayName = loggedInUser?.name || "Challenger";
  const currentTestCases = QUESTIONS[questionIndex]?.testCases || [];

  return (
    <div className="app-root">
      {/* Header now receives onLogout to show logout button */}
      <Header
        username={displayName}
        timeLeft={timeLeft}
        challengeEnded={challengeEnded}
        onLogout={handleLogout}
      />

      {/* Question navigation indicator */}
      <div className="question-nav-bar">
        <span className="question-nav-label">
          Question {questionIndex + 1} of {QUESTIONS.length}
        </span>
        <div className="question-nav-dots">
          {QUESTIONS.map((_, i) => (
            <span
              key={i}
              className={`question-dot ${i === questionIndex ? "question-dot-active" : ""}`}
            />
          ))}
        </div>
      </div>

      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner" />
          <p className="loading-text">Loading challenge...</p>
        </div>
      )}
      {error && !loading && (
        <div className="error-banner">
          <span>⚠ {error}</span>
          <button onClick={() => window.location.reload()} className="retry-btn">Retry</button>
        </div>
      )}
      {!loading && !error && (
        <main className="main-split">
          {/* question panel on left, editor on right per request */}
          <div className="split-left">
            <ProblemPanel
              question={question} puzzleInput={puzzleInput}
              answer={answer} setAnswer={setAnswer}
              onSubmit={handleSubmit} isSubmitting={isSubmitting}
              disabled={challengeEnded}
              /* Pass test cases and next-question props to ProblemPanel */
              testCases={currentTestCases}
              onNext={handleNext}
              isLastQuestion={isLastQuestion}
            />
          </div>
          <div className="split-right">
            <CodeEditor
              code={code} setCode={setCode}
              language={language} setLanguage={setLanguage}
              puzzleInput={puzzleInput}
              executionOutput={executionOutput} setExecutionOutput={setExecutionOutput}
              isExecuting={isExecuting} setIsExecuting={setIsExecuting}
              disabled={challengeEnded}
              starterTemplates={question?.starterTemplates}
            />
          </div>
        </main>
      )}

      {resultsModal && <ResultsModal result={resultsModal} onClose={() => setResultsModal(null)} />}

      {challengeEnded && !resultsModal && (
        <div className="modal-backdrop">
          <div className="modal-card ended-modal">
            <div className="ended-icon">⏰</div>
            <h2 className="ended-title">Challenge Ended</h2>
            <p className="ended-sub">Time's up! The 60-minute window has closed.</p>
            <button className="btn-primary" onClick={() => window.location.reload()}>Try Again</button>
          </div>
        </div>
      )}
    </div>
  );
}
