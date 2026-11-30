import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { changePasswordWithCode, requestPasswordReset } from "./accounts";
import "./Auth.css";

export default function ResetPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(location.state?.email || "");
  const [codeRequested, setCodeRequested] = useState(false);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const normalizedEmail = email.trim().toLowerCase();

  async function sendCode() {
    try {
      const { nextStep } = await requestPasswordReset(normalizedEmail);
      if (nextStep.resetPasswordStep === "DONE") {
        navigate("/login", { replace: true, state: { resetEmail: normalizedEmail } });
        return;
      }
    } catch (error) {
      if (error.name !== "UserNotFoundException") throw error;
    }
    setCode("");
    setCodeRequested(true);
    setNotice("If that email can receive a reset code, enter it below.");
  }

  async function run(action) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (error) {
      setError(error.message || "Unable to reset your password. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    if (!codeRequested) return run(sendCode);
    if (password !== confirmation) {
      setError("Passwords do not match.");
      return;
    }
    return run(async () => {
      await changePasswordWithCode(normalizedEmail, code.trim(), password);
      navigate("/login", { replace: true, state: { resetEmail: normalizedEmail } });
    });
  }

  function changeEmail() {
    setCodeRequested(false);
    setCode("");
    setPassword("");
    setConfirmation("");
    setNotice("");
    setError("");
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1 className="brand-title">Reset your <span>password</span></h1>
        <p className="auth-subtitle">Use the email address associated with your GroupGo account.</p>

        <form onSubmit={submit}>
          <label htmlFor="reset-email">Email Address</label>
          <input id="reset-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} disabled={busy} readOnly={codeRequested} required />

          {codeRequested && <>
            <label htmlFor="reset-code">Reset Code</label>
            <input id="reset-code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value)} disabled={busy} required />
            <label htmlFor="reset-password">New Password</label>
            <input id="reset-password" type="password" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} disabled={busy} required />
            <label htmlFor="reset-confirmation">Confirm New Password</label>
            <input id="reset-confirmation" type="password" autoComplete="new-password" minLength={8} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} disabled={busy} required />
          </>}

          {notice && <p role="status">{notice}</p>}
          {error && <p role="alert">{error}</p>}
          <button type="submit" className="login-button" disabled={busy}>
            {busy ? "Please wait…" : codeRequested ? "Reset Password" : "Send Reset Code"}
          </button>

          {codeRequested && <div className="auth-switch">
            <button type="button" onClick={() => run(sendCode)} disabled={busy}>Resend Code</button>{" "}
            <button type="button" onClick={changeEmail} disabled={busy}>Change Email</button>
          </div>}
        </form>
        <p className="auth-switch"><Link to="/login">Back to Log In</Link></p>
      </section>
    </main>
  );
}
