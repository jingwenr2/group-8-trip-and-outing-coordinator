
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Auth.css";
import { authenticate, signedInEmail } from "./accounts";

function Login({ onLogin }) {
  const navigate = useNavigate();
  const location = useLocation();
  const verifiedEmail = location.state?.verifiedEmail;
  const resetEmail = location.state?.resetEmail;
  const [email, setEmail] = useState(verifiedEmail || resetEmail || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const username = email.trim().toLowerCase();
      const result = await authenticate(username, password);
      if (result.nextStep.signInStep === "CONFIRM_SIGN_UP") {
        navigate("/signup", { state: { pendingEmail: username } });
        return;
      }
      if (result.nextStep.signInStep === "RESET_PASSWORD") {
        navigate("/reset-password", { state: { email: username } });
        return;
      }
      if (!result.isSignedIn) throw new Error("This Cognito account requires an additional sign-in step.");
      const sessionEmail = await signedInEmail();
      if (!sessionEmail) throw new Error("Cognito did not return an email for this account.");
      const profileDraft = verifiedEmail === sessionEmail ? location.state?.profileDraft : null;
      const hasProfile = await onLogin(sessionEmail, profileDraft);
      navigate(hasProfile && !profileDraft ? "/events" : "/profile", {
        replace: true,
        state: !hasProfile && profileDraft ? { profileDraft, email: sessionEmail } : null,
      });
    } catch (error) {
      setError(error.message || "Unable to log in. Please try again.");
    } finally { setBusy(false); }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">

        <h1 className="brand-title">
          Welcome to <span>GroupGo</span>
        </h1>

        <p className="auth-subtitle">
          Bring your group together. Plan your next adventure.
        </p>

        <h2>Log In</h2>
        {verifiedEmail && <p role="status">Email verified. Log in to continue.</p>}
        {resetEmail && <p role="status">Password reset. Log in with your new password.</p>}

        <form onSubmit={handleLogin}>
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p role="alert">{error}</p>}
          <button type="submit" className="login-button" disabled={busy}>
            {busy ? "Logging in…" : "Log In"}
          </button>
        </form>

        <p className="auth-switch">
          <Link to="/reset-password" state={{ email }}>Forgot your password?</Link>
        </p>

        <p className="auth-switch">
          Don't have an account?{" "}
          <Link to="/signup">Sign Up</Link>
        </p>

      </section>
    </main>
  );
}

export default Login;
