import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { profileKey, readProfile } from "./profileStorage";
import "../AuthPages/Auth.css";
import "./Profile.css";

export default function Profile({ email, onLogout }) {
  const navigate = useNavigate();
  const [saved, setSaved] = useState(() => readProfile(email));
  const [draft, setDraft] = useState(() => saved || { name: "", location: "", bio: "", interests: "" });
  const [editing, setEditing] = useState(!saved);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function update(event) {
    setDraft({ ...draft, [event.target.name]: event.target.value });
  }

  function save(event) {
    event.preventDefault();
    if (!draft.name.trim()) {
      setError("Please enter your name.");
      return;
    }
    const profile = Object.fromEntries(Object.entries(draft).map(([key, value]) => [key, value.trim()]));
    try {
      localStorage.setItem(profileKey(email), JSON.stringify(profile));
    } catch {
      setError("Your profile could not be saved. Please allow browser storage and try again.");
      return;
    }
    setSaved(profile);
    setDraft(profile);
    setEditing(false);
    setError("");
    setMessage("Profile saved.");
  }

  return (
    <main className="auth-page profile-page">
      <section className="auth-card profile-card">
        <nav className="profile-nav" aria-label="Account">
          <Link to="/events">My Events</Link>
          <button type="button" onClick={async () => { await onLogout(); navigate("/login", { replace: true }); }}>Log Out</button>
        </nav>
        <h1 className="brand-title">Your <span>GroupGo</span> profile</h1>
        <p className="auth-subtitle">{saved ? "Ready for your next adventure." : "Tell your group a little about yourself."}</p>
        <p className="profile-email">{email}</p>
        <p role="status">{message}</p>
        {editing ? (
          <form onSubmit={save}>
            <label htmlFor="profile-name">Display name *</label>
            <input id="profile-name" name="name" value={draft.name} onChange={update} required maxLength={80} autoComplete="name" />
            <label htmlFor="profile-location">Location</label>
            <input id="profile-location" name="location" value={draft.location} onChange={update} maxLength={120} placeholder="City or region" autoComplete="address-level2" />
            <label htmlFor="profile-bio">About you</label>
            <textarea id="profile-bio" name="bio" value={draft.bio} onChange={update} maxLength={500} rows={4} placeholder="What do you enjoy doing with friends?" />
            <label htmlFor="profile-interests">Interests</label>
            <input id="profile-interests" name="interests" value={draft.interests} onChange={update} maxLength={200} placeholder="Hiking, food, museums…" />
            {error && <p role="alert" className="profile-error">{error}</p>}
            <button className="login-button" type="submit">{saved ? "Save Changes" : "Create Profile"}</button>
            {saved && <button type="button" onClick={() => { setDraft(saved); setEditing(false); setError(""); }}>Cancel</button>}
          </form>
        ) : (
          <div className="profile-summary">
            <div className="profile-avatar" aria-hidden="true">{saved.name[0].toUpperCase()}</div>
            <h2>{saved.name}</h2>
            <dl>
              <dt>Location</dt><dd>{saved.location || "Not added yet"}</dd>
              <dt>About you</dt><dd>{saved.bio || "Not added yet"}</dd>
              <dt>Interests</dt><dd>{saved.interests || "Not added yet"}</dd>
            </dl>
            <button className="login-button" onClick={() => { setEditing(true); setMessage(""); }}>Edit Profile</button>
            <Link className="profile-continue" to="/events">Explore Events →</Link>
          </div>
        )}
      </section>
    </main>
  );
}
