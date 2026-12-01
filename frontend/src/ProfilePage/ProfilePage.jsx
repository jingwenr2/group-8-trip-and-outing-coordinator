
import { useState } from "react";
<<<<<<< Updated upstream
import { Link, useNavigate } from "react-router-dom";
import { events as defaultEvents } from "../data/events";
import { readProfile, saveProfile as storeProfile } from "./profileStorage";
import "./ProfilePage.css";

function Profile({ events = defaultEvents, email, onLogout }) {
  const navigate = useNavigate();
=======
import "./ProfilePage.css";

// Automatically calculate zodiac sign from birthdate
function getZodiacSign(birthdate) {
  if (!birthdate) return "";
>>>>>>> Stashed changes

  const date = new Date(`${birthdate}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "";

  const month = date.getMonth() + 1;
  const day = date.getDate();

  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) {
    return "Aries";
  } else if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) {
    return "Taurus";
  } else if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) {
    return "Gemini";
  } else if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) {
    return "Cancer";
  } else if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) {
    return "Leo";
  } else if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) {
    return "Virgo";
  } else if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) {
    return "Libra";
  } else if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) {
    return "Scorpio";
  } else if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) {
    return "Sagittarius";
  } else if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) {
    return "Capricorn";
  } else if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) {
    return "Aquarius";
  } else {
    return "Pisces";
  }
}

function Profile() {
  // Profile information
  const [profile, setProfile] = useState(() => readProfile(email) ?? {
    name: "Your Name",
    birthdate: "",
    mbti: "",
    aboutMe: "",
    preferences: ["Food", "Outdoors", "Travel"],
    photo: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(profile);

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

  const mbtiTypes = [
    "INTJ",
    "INTP",
    "ENTJ",
    "ENTP",
    "INFJ",
    "INFP",
    "ENFJ",
    "ENFP",
    "ISTJ",
    "ISFJ",
    "ESTJ",
    "ESFJ",
    "ISTP",
    "ISFP",
    "ESTP",
    "ESFP",
  ];

  // Update profile information
  function handleProfileChange(e) {
    const { name, value } = e.target;

    setEditForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Update selected preferences
  function togglePreference(preference) {
    setEditForm((prev) => ({
      ...prev,
      preferences: prev.preferences.includes(preference)
        ? prev.preferences.filter((item) => item !== preference)
        : [...prev.preferences, preference],
    }));
  }

  // Save profile changes
  function saveProfile(e) {
    e.preventDefault();
    storeProfile(email, editForm);
    setProfile(editForm);
    setIsEditing(false);
  }

  // Find events happening this month
  const today = new Date();

  const upcomingEvents = events
    .filter((event) => {
      if (!event.date) return false;

      const eventDate = /^\d{4}-\d{2}-\d{2}$/.test(event.date)
        ? new Date(`${event.date}T00:00:00`)
        : new Date(event.date);

      if (Number.isNaN(eventDate.getTime())) return false;

      return (
        eventDate.getMonth() === today.getMonth() &&
        eventDate.getFullYear() === today.getFullYear() &&
        eventDate >= new Date(today.getFullYear(), today.getMonth(), today.getDate())
      );
    })
    .sort((a, b) => {
      const dateA = new Date(`${a.date}T00:00:00`);
      const dateB = new Date(`${b.date}T00:00:00`);
      return dateA - dateB;
    })
    .slice(0, 5);

  // Format birthdate for profile card
  function formatBirthdate(date) {
    if (!date) return "Not provided";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not provided";
    }

    return parsedDate.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }
gi

  return (
    <main className="profile-page">

      {/* Page Header */}
      <header className="profile-header">
        <div>
          <span className="profile-eyebrow">
            YOUR GROUPGO ACCOUNT
          </span>
          <h1>My Profile</h1>
        </div>
        <button className="edit-profile-button" type="button" onClick={async () => {
          await onLogout();
          navigate("/login", { replace: true });
        }}>Log Out</button>
      </header>

      {/* PROFILE CARD */}
      <section className="license-card">

        <div className="license-header">
          <div>
            <h2>GROUPGO</h2>
            <p>ADVENTURE CARD</p>
          </div>

          <span className="license-symbol">✦</span>
        </div>

        <div className="license-body">

          {/* PROFILE PHOTO */}
          <div className="profile-photo">
            {profile.photo ? (
              <img src={profile.photo} alt="Profile" />
            ) : (
              <span>👤</span>
            )}
          </div>

          {/* PROFILE INFORMATION */}
          <div className="profile-information">

            <div className="profile-info-field">
              <span>NAME</span>
              <h2>{profile.name || "Your Name"}</h2>
            </div>

            <div className="profile-info-field">
              <span>BIRTHDATE</span>
              <h3>{formatBirthdate(profile.birthdate)}</h3>
            </div>

            <div className="profile-info-field">
              <span>ZODIAC SIGN</span>
              <h3>
                {getZodiacSign(profile.birthdate) || "Not provided"}
              </h3>
            </div>

            <div className="profile-info-field">
              <span>MBTI</span>
              <h3>{profile.mbti || "Not provided"}</h3>
            </div>

            <div className="profile-info-field">
              <span>MEMBER ID</span>
              <h3>GG-000001</h3>
            </div>

          </div>
        </div>

        {/* ABOUT ME */}
        <div className="license-about">
          <span>ABOUT ME</span>
          <p>
            {profile.aboutMe ||
              "Tell everyone a little about yourself!"}
          </p>
        </div>

        {/* PREFERENCES */}
        <div className="license-preferences">
          <span>PREFERENCES</span>

          <div className="preference-tags">
            {profile.preferences.length > 0 ? (
              profile.preferences.map((preference) => (
                <span key={preference} className="preference-tag">
                  {preference}
                </span>
              ))
            ) : (
              <p>No preferences selected.</p>
            )}
          </div>
        </div>

        {/* CARD FOOTER */}
        <div className="license-footer">
          <span>YOUR SOCIAL PLANNING IDENTITY</span>
          <strong>LET'S GO!</strong>
        </div>

      </section>

      {/* EDIT PROFILE BUTTON */}
      <div className="profile-actions">
        <button
          className="edit-profile-button"
          onClick={() => {
            setEditForm(profile);
            setIsEditing(!isEditing);
          }}
        >
          {isEditing ? "Close Editor" : "Edit Profile"}
        </button>
      </div>

      {/* EDIT PROFILE FORM */}
      {isEditing && (
        <section className="edit-profile-section">
          <h2>Edit Your Profile</h2>

          <form onSubmit={saveProfile}>

            {/* FULL NAME */}
            <div className="profile-form-field">
              <label htmlFor="profile-name">
                Full Name
              </label>

              <input
                id="profile-name"
                name="name"
                type="text"
                value={editForm.name}
                onChange={handleProfileChange}
                required
              />
            </div>

            {/* BIRTHDATE */}
            <div className="profile-form-field">
              <label htmlFor="profile-birthdate">
                Birthdate
              </label>

              <input
                id="profile-birthdate"
                name="birthdate"
                type="date"
                value={editForm.birthdate}
                max={new Date().toLocaleDateString("en-CA")}
                onChange={handleProfileChange}
              />

              <small>
                Your zodiac sign will be calculated automatically.
              </small>
            </div>

            {/* MBTI */}
            <div className="profile-form-field">
              <label htmlFor="profile-mbti">
                MBTI Personality
              </label>

              <select
                id="profile-mbti"
                name="mbti"
                value={editForm.mbti}
                onChange={handleProfileChange}
              >
                <option value="">Select your MBTI</option>

                {mbtiTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* ABOUT ME */}
            <div className="profile-form-field">
              <label htmlFor="profile-about">
                About Me
              </label>

              <textarea
                id="profile-about"
                name="aboutMe"
                rows="4"
                maxLength="250"
                placeholder="Tell everyone a little about yourself..."
                value={editForm.aboutMe}
                onChange={handleProfileChange}
              />

              <small>
                {editForm.aboutMe.length}/250 characters
              </small>
            </div>

            {/* PROFILE PHOTO */}
            <div className="profile-form-field">
              <label htmlFor="profile-photo">
                Profile Photo URL
              </label>

              <input
                id="profile-photo"
                name="photo"
                type="url"
                placeholder="https://example.com/photo.jpg"
                value={editForm.photo}
                onChange={handleProfileChange}
              />
            </div>

            {/* PREFERENCES */}
            <div className="profile-form-field">
              <label>Choose Your Preferences</label>

              <div className="edit-preferences">
                {availablePreferences.map((preference) => (
                  <button
                    type="button"
                    key={preference}
                    className={
                      editForm.preferences.includes(preference)
                        ? "preference-option selected"
                        : "preference-option"
                    }
                    onClick={() => togglePreference(preference)}
                  >
                    {preference}
                  </button>
                ))}
              </div>
            </div>

            {/* SAVE CHANGES */}
            <button
              type="submit"
              className="save-profile-button"
            >
              Save Changes
            </button>

          </form>
        </section>
      )}

    </main>
  );
}

export default Profile;
