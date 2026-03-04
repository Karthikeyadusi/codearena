import { useState } from "react";
import { loginUser } from "../services/auth";

/**
 * LoginPage — User login form.
 * Accepts name input, checks against localStorage-registered users.
 * On success, stores logged-in user and calls onSuccess() to go to main app.
 * Calls onRegister() to navigate to registration.
 */
export default function LoginPage({ onSuccess, onRegister }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = () => {
    setError("");
    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }

    setSubmitting(true);
    const result = loginUser(name);
    setSubmitting(false);

    if (result.success) {
      onSuccess(result.user); // Pass user to parent, redirect to dashboard
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="auth-root">
      {/* Background glow effect */}
      <div className="auth-glow" />

      <div className="auth-card">
        {/* Brand Header */}
        <div className="auth-brand">
          <span className="brand-icon">⚔</span>
          <span className="brand-name">
            Code<span className="brand-accent">Arena</span>
          </span>
        </div>

        <h2 className="auth-title">Welcome Back</h2>
        <p className="auth-subtitle">Sign in to continue competing</p>

        {/* Error message */}
        {error && (
          <div className="auth-error">
            <span>⚠ {error}</span>
          </div>
        )}

        {/* Name field */}
        <div className="auth-field">
          <label className="auth-label">Name</label>
          <input
            className="auth-input"
            type="text"
            placeholder="Enter your registered name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            autoFocus
          />
        </div>

        {/* Login button */}
        <button
          className="auth-btn"
          onClick={handleLogin}
          disabled={submitting}
        >
          {submitting ? "Signing in..." : "Enter Arena →"}
        </button>

        {/* Link to register */}
        <p className="auth-switch">
          New here?{" "}
          <button className="auth-link" onClick={onRegister}>
            Create an account
          </button>
        </p>
      </div>
    </div>
  );
}
