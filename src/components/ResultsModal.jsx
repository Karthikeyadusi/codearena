/**
 * ResultsModal — shows submission results with star-rating style feedback.
 */
export default function ResultsModal({ result, onClose }) {
  const isCorrect = result?.correct === true;
  const isError = !!result?.error;

  const stars = isCorrect ? 5 : isError ? 0 : 2;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card results-modal" onClick={(e) => e.stopPropagation()}>
        {/* Icon */}
        <div className={`result-icon ${isCorrect ? "result-correct" : isError ? "result-error" : "result-wrong"}`}>
          {isCorrect ? "✅" : isError ? "⚠️" : "❌"}
        </div>

        {/* Title */}
        <h2 className="result-title">
          {isCorrect ? "Correct Answer!" : isError ? "Submission Error" : "Incorrect Answer"}
        </h2>

        {/* Stars */}
        {!isError && (
          <div className="star-rating">
            {Array.from({ length: 5 }).map((_, i) => (
              <span key={i} className={`star ${i < stars ? "star-filled" : "star-empty"}`}>★</span>
            ))}
          </div>
        )}

        {/* Message */}
        <p className="result-message">
          {isCorrect
            ? result.message || "Outstanding work! You solved the puzzle correctly."
            : isError
            ? result.error
            : result.message || "That's not quite right. Review your logic and try again!"}
        </p>

        {/* Expected answer on wrong submission */}
        {!isCorrect && !isError && result?.expectedAnswer && (
          <div className="result-detail">
            <span className="result-detail-label">Expected:</span>
            <code className="result-detail-value">{result.expectedAnswer}</code>
          </div>
        )}

        {/* Your answer */}
        {result?.submittedAnswer && (
          <div className="result-detail">
            <span className="result-detail-label">Your answer:</span>
            <code className={`result-detail-value ${isCorrect ? "answer-correct" : "answer-wrong"}`}>
              {result.submittedAnswer}
            </code>
          </div>
        )}

        {/* Points */}
        {isCorrect && result?.points && (
          <div className="result-points">
            +{result.points} points earned!
          </div>
        )}

        {/* Actions */}
        <div className="result-actions">
          <button className="btn-ghost" onClick={onClose}>
            {isCorrect ? "Continue" : "Try Again"}
          </button>
          {isCorrect && (
            <button className="btn-primary" onClick={onClose}>
              🏆 View Leaderboard
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
