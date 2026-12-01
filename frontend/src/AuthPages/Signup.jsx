
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { authenticate, confirmEmail, register, requestCode, signedInEmail } from "./accounts";
import "./Auth.css";

const availablePreferences = [
  "Food",
  "Outdoors",
  "Travel",
  "Culture",
  "Entertainment",
  "Shopping",
  "Sports",
  "Nightlife",
];

function Signup({ onLogin }) {
  const navigate = useNavigate();
  const location = useLocation();
  const pendingEmail = location.state?.pendingEmail || "";
  const [verifying, setVerifying] = useState(Boolean(pendingEmail));
  const [code, setCode] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    birthday: "",
    email: pendingEmail,
    password: "",
    confirmPassword: "",
    preferences: [],
  });
  const email = formData.email.trim().toLowerCase();

  const [error, setError] = useState("");

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function togglePreference(preference) {
    setFormData((prev) => ({
      ...prev,
      preferences: prev.preferences.includes(preference)
        ? prev.preferences.filter((item) => item !== preference)
        : [...prev.preferences, preference],
    }));
  }

  async function run(action) {
    setError("");
    setNotice("");
    setBusy(true);
    try {
      await action();
    } catch (error) {
      setError(error.message || "Unable to complete signup. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function finishSignup() {
    const profileDraft = formData.firstName.trim() && formData.lastName.trim() && formData.birthday ? {
      name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
      birthdate: formData.birthday,
      preferences: formData.preferences,
      photo: "",
    } : null;
    let sessionEmail = "";
    try {
      if (formData.password) {
        const result = await authenticate(email, formData.password);
        if (result.isSignedIn) sessionEmail = await signedInEmail();
      }
    } catch {
      // The account can still be used through the login form after confirmation.
    }
    if (!sessionEmail) {
      navigate("/login", { replace: true, state: { verifiedEmail: email, profileDraft } });
      return;
    }

    const saved = await onLogin(sessionEmail, profileDraft);
    navigate("/profile", {
      replace: true,
      state: !saved && profileDraft ? { profileDraft, email: sessionEmail } : null,
    });
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (verifying) {
      return run(async () => {
        const result = await confirmEmail(email, code);
        if (!result.isSignUpComplete) throw new Error("Cognito requires another signup step.");
        await finishSignup();
      });
    }
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError("Enter your first and last name.");
      return;
    }
    if (!formData.birthday) {
      setError("Enter your birthday.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }
    if (!formData.preferences.length) {
      setError("Please select at least one preference.");
      return;
    }

    return run(async () => {
      try {
        const result = await register(email, formData.password);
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

  return (
    <main className="auth-page">
      <section className="auth-card signup-card">

        <h1 className="brand-title">
          Join <span>GroupGo</span>
        </h1>

        <p className="auth-subtitle">
          Create your profile and start planning your next adventure.
        </p>

        <h2>{verifying ? "Verify Your Email" : "Create Your Account"}</h2>

        <form onSubmit={handleSubmit}>
          {verifying ? <>
            <p>Enter the six-digit code from your email at {email}.</p>
            <label htmlFor="signup-code">Verification Code</label>
            <input id="signup-code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value)} disabled={busy} required />
          </> : <>

            <label htmlFor="firstName">First Name</label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              autoComplete="given-name"
              placeholder="Enter your first name"
              value={formData.firstName}
              onChange={handleChange}
              disabled={busy}
              required
            />

            <label htmlFor="lastName">Last Name</label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              autoComplete="family-name"
              placeholder="Enter your last name"
              value={formData.lastName}
              onChange={handleChange}
              disabled={busy}
              required
            />

            <label htmlFor="birthday">Birthday</label>
            <input
              id="birthday"
              name="birthday"
              type="date"
              autoComplete="bday"
              max={new Date().toLocaleDateString("en-CA")}
              value={formData.birthday}
              onChange={handleChange}
              disabled={busy}
              required
            />

            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              disabled={busy}
              required
            />

            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              placeholder="Create a password"
              value={formData.password}
              onChange={handleChange}
              disabled={busy}
              required
              minLength="8"
            />

            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleChange}
              disabled={busy}
              required
              minLength="8"
            />

            <div className="signup-preferences">
              <label>Choose Your Preferences</label>
              <p>Select the activities you're interested in.</p>

              <div className="signup-preference-options">
                {availablePreferences.map((preference) => (
                  <button
                    key={preference}
                    type="button"
                    className={
                      formData.preferences.includes(preference)
                        ? "signup-preference selected"
                        : "signup-preference"
                    }
                    onClick={() => togglePreference(preference)}
                    disabled={busy}
                    aria-pressed={formData.preferences.includes(preference)}
                  >
                    {preference}
                  </button>
                ))}
              </div>
            </div>

          </>}
          {notice && <p role="status">{notice}</p>}
          {error && <p className="signup-error" role="alert">{error}</p>}

          <button type="submit" className="login-button" disabled={busy}>
            {busy ? "Please wait…" : verifying ? "Verify Email" : "Send Verification Code"}
          </button>
          {verifying && <div className="auth-switch">
            <button type="button" disabled={busy} onClick={() => run(async () => {
              await requestCode(email);
              setCode("");
              setNotice("A new verification code was sent.");
            })}>Resend Code</button>{" "}
            <button type="button" disabled={busy} onClick={changeEmail}>Change Email</button>
          </div>}

        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log In</Link>
        </p>

      </section>
    </main>
  );
}

export default Signup;
