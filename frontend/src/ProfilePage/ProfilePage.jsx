
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loadProfile, saveProfile as storeProfile } from "./profileStorage";
import "./ProfilePage.css";

const jpegPrefix = "data:image/jpeg;base64,";
const photoTypes = ["image/jpeg", "image/png", "image/webp"];

async function prepareProfilePhoto(file) {
  if (!photoTypes.includes(file.type)) {
    throw new Error("Choose a JPEG, PNG, or WebP photo.");
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error("Choose a photo smaller than 15 MB.");
  }

  let image;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw new Error("This image could not be opened. Choose another photo.");
  }

  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 384 / Math.max(image.width, image.height));
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));

    const context = canvas.getContext("2d", { alpha: false });
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.85, 0.65, 0.45]) {
      const photo = canvas.toDataURL("image/jpeg", quality);
      if (photo.startsWith(jpegPrefix) && photo.length <= 65_536) return photo;
    }
    throw new Error("This photo is too large after resizing. Choose another photo.");
  } finally {
    image.close();
  }
}

// Automatically calculate zodiac sign from birthdate
function getZodiacSign(birthdate) {
  if (!birthdate) return "";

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

function Profile({ email, onLogout }) {
  const navigate = useNavigate();

  const location = useLocation();
  const draft = location.state?.email === email ? location.state.profileDraft : null;
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [preparingPhoto, setPreparingPhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    loadProfile(email, draft).then((stored) => {
      if (active) setProfile(stored ?? {
        name: "Your Name",
        age: "",
        birthdate: "",
        mbti: "",
        aboutMe: "",
        preferences: ["Food", "Outdoors", "Travel"],
        photo: "",
      });
    }).catch((error) => {
      if (active) setLoadError(error.message || "Unable to load your profile.");
    });
    return () => { active = false; };
  }, [email, draft, loadAttempt]);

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

  async function selectPhoto(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setPreparingPhoto(true);
    setPhotoError("");
    try {
      const photo = await prepareProfilePhoto(file);
      setEditForm((form) => ({ ...form, photo }));
    } catch (error) {
      setPhotoError(error.message || "Unable to prepare this photo.");
    } finally {
      setPreparingPhoto(false);
    }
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
  async function saveProfile(e) {
    e.preventDefault();
    if (saving || preparingPhoto) return;
    setSaving(true);
    setSaveError("");
    try {
      setProfile(await storeProfile(editForm));
      setIsEditing(false);
    } catch (error) {
      setSaveError(error.message || "Unable to save your profile.");
    } finally {
      setSaving(false);
    }
  }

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

  if (!profile) return (
    <main className="profile-page">
      {loadError ? <>
        <p role="alert">{loadError}</p>
        <button type="button" className="edit-profile-button" onClick={() => {
          setLoadError("");
          setLoadAttempt((attempt) => attempt + 1);
        }}>Try Again</button>
      </> : <p role="status">Loading your profile…</p>}
      <p><Link to="/events">Back to Events</Link></p>
    </main>
  );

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
          disabled={saving || preparingPhoto}
          onClick={() => {
            setPhotoError("");
            setSaveError("");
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
              <label htmlFor="profile-photo-file">Upload Profile Photo</label>
              <input
                id="profile-photo-file"
                type="file"
                accept={photoTypes.join(",")}
                aria-describedby="profile-photo-help"
                onChange={selectPhoto}
                disabled={saving || preparingPhoto}
              />
              <small id="profile-photo-help">JPEG, PNG, or WebP, up to 15 MB.</small>
              {preparingPhoto && <p role="status">Preparing your photo…</p>}
              {photoError && <p role="alert">{photoError}</p>}
              {editForm.photo.startsWith(jpegPrefix) && (
                <div className="profile-photo">
                  <img src={editForm.photo} alt="Profile photo preview" />
                </div>
              )}
              <label htmlFor="profile-photo">Or use a Profile Photo URL</label>
              <input
                id="profile-photo"
                name="photo"
                type="url"
                placeholder="https://example.com/photo.jpg"
                value={editForm.photo.startsWith(jpegPrefix) ? "" : editForm.photo}
                onChange={handleProfileChange}
                disabled={saving || preparingPhoto}
              />
              {editForm.photo && (
                <button
                  className="edit-profile-button"
                  type="button"
                  disabled={saving || preparingPhoto}
                  onClick={() => {
                    setPhotoError("");
                    setEditForm((form) => ({ ...form, photo: "" }));
                  }}
                >
                  Remove Photo
                </button>
              )}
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

            {saveError && <p role="alert">{saveError}</p>}
            <button type="submit" className="save-profile-button" disabled={saving || preparingPhoto}>
              {saving ? "Saving…" : "Save Changes"}
            </button>

          </form>
        </section>
      )}

    </main>
  );
}

export default Profile;
