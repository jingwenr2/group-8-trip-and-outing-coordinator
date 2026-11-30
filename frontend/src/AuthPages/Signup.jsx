import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { authenticate, confirmEmail, register, requestCode, signedInEmail } from "./accounts";
import "./Auth.css";

export default function Signup({ onLogin }) {
  const navigate = useNavigate();
  const location = useLocation();
  const pendingEmail = location.state?.pendingEmail || "";
  const [email, setEmail] = useState(pendingEmail);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [verifying, setVerifying] = useState(Boolean(pendingEmail));
  const [code, setCode] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const normalizedEmail = email.trim().toLowerCase();

  async function resendCode() {
    await requestCode(normalizedEmail);
    setCode("");
    setNotice("A new verification code was sent.");
  }

  async function finishSignup() {
    try {
      if (password) {
        const result = await authenticate(normalizedEmail, password);
        if (result.isSignedIn) {
          const sessionEmail = await signedInEmail();
          if (sessionEmail) {
            const hasProfile = onLogin(sessionEmail);
            navigate(hasProfile ? "/events" : "/profile", { replace: true });
            return;
          }
        }
      }
    } catch {
      // The account is confirmed even if automatic sign-in fails.
    }
    navigate("/login", { replace: true, state: { verifiedEmail: normalizedEmail } });
  }

  async function run(action) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (error) {
      setError(error.message || "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event) {
    event.preventDefault();
    if (verifying) {
      return run(async () => {
        const result = await confirmEmail(normalizedEmail, code);
        if (!result.isSignUpComplete) throw new Error("Cognito requires another signup step.");
        await finishSignup();
      });
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    return run(async () => {
      try {
        const result = await register(normalizedEmail, password);
        if (result.isSignUpComplete) await finishSignup();
        else setVerifying(true);
      } catch (error) {
        if (error.name !== "UsernameExistsException") throw error;
        setVerifying(true);
        setNotice("An account already exists. If it is unverified, request a new code here.");
      }
    });
  }

  function changeEmail() {
    setVerifying(false);
    setCode("");
    setError("");
    setNotice("");
  }

  return <main className="auth-page">
    <section className="auth-card">
      <h1 className="brand-title">Join <span>GroupGo</span></h1>
      <p className="auth-subtitle">Verify your email to create an account.</p>
      <h2>{verifying ? "Verify your email" : "Sign Up"}</h2>
      <form onSubmit={submit}>
        {verifying ? <>
          <p>Enter the six-digit code from your email at {normalizedEmail}.</p>
          <label htmlFor="signup-code">Verification Code</label>
          <input id="signup-code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value)} required />
        </> : <>
          <label htmlFor="signup-email">Email Address</label>
          <input id="signup-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} disabled={busy} required />
          <label htmlFor="signup-password">Password</label>
          <input id="signup-password" type="password" autoComplete="new-password" minLength={8} value={password} disabled={busy} onChange={(event) => setPassword(event.target.value)} required aria-describedby="password-help" />
          <small id="password-help">Use at least 8 characters.</small>
          <label htmlFor="signup-confirm">Confirm Password</label>
          <input id="signup-confirm" type="password" autoComplete="new-password" value={confirm} disabled={busy} onChange={(event) => setConfirm(event.target.value)} required />
        </>}
        {notice && <p role="status">{notice}</p>}
        {error && <p role="alert">{error}</p>}
        <button type="submit" className="login-button" disabled={busy}>
          {busy ? "Please wait…" : verifying ? "Verify Email" : "Send Verification Code"}
        </button>
        {verifying && <div className="auth-switch">
          <button type="button" disabled={busy} onClick={() => run(resendCode)}>Resend Code</button>{" "}
          <button type="button" disabled={busy} onClick={changeEmail}>Change Email</button>
        </div>}
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Log In</Link></p>
    </section>
  </main>;
}
