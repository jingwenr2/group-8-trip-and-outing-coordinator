
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { events as defaultEvents } from "../data/events";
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

function Profile({ events = defaultEvents, email, onLogout }) {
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
          <span className="profile-eyebrow">YOUR GROUPGO ACCOUNT</span>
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

          <div className="profile-photo">
            {profile.photo ? (
              <img src={profile.photo} alt="Profile" />
            ) : (
              <span>👤</span>
            )}
          </div>

          <div className="profile-information">

            <div className="profile-info-field">
              <span>NAME</span>
              <h2>{profile.name}</h2>
            </div>

            <div className="profile-info-field">
              <span>AGE</span>
              <h3>{profile.age || "Not provided"}</h3>
            </div>

            <div className="profile-info-field">
              <span>MEMBER ID</span>
              <h3>GG-000001</h3>
            </div>

          </div>
        </div>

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

        <div className="license-footer">
          <span>YOUR SOCIAL PLANNING IDENTITY</span>
          <strong>LET'S GO!</strong>
        </div>

      </section>

      {/* EDIT PROFILE */}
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

      {isEditing && (
        <section className="edit-profile-section">
          <h2>Edit Your Profile</h2>

          <form onSubmit={saveProfile}>

            <div className="profile-form-field">
              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                name="name"
                type="text"
                value={editForm.name}
                onChange={handleProfileChange}
                required
              />
            </div>

            <div className="profile-form-field">
              <label htmlFor="profile-age">Age</label>
              <input
                id="profile-age"
                name="age"
                type="number"
                min="1"
                max="120"
                value={editForm.age}
                onChange={handleProfileChange}
              />
            </div>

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

      {/* UPCOMING EVENTS */}
      <section className="upcoming-events-section">

        <div className="upcoming-events-header">
          <div>
            <span className="profile-eyebrow">YOUR PLANS</span>
            <h2>Upcoming Events</h2>
            <p>Here are your upcoming adventures this month.</p>
          </div>

          <Link to="/events" className="view-all-events">
            View All →
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="no-upcoming-events">
            <span>✦</span>
            <h3>No upcoming events yet</h3>
            <p>Start planning your next adventure with your friends!</p>

            <button
              onClick={() => navigate("/events/new")}
              className="create-button"
            >
              + Create an Event
            </button>
          </div>
        ) : (
          <div className="upcoming-events-list">
            {upcomingEvents.map((event) => (
              <article
                key={event.id}
                className="upcoming-event-card"
                onClick={() => navigate(`/events/${event.id}`)}
                role="link"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    navigate(`/events/${event.id}`);
                  }
                }}
              >
                <div className="upcoming-event-date">
                  <span>
                    {new Date(
                      /^\d{4}-\d{2}-\d{2}$/.test(event.date)
                        ? `${event.date}T00:00:00`
                        : event.date
                    ).toLocaleDateString("en-US", {
                      month: "short",
                    })}
                  </span>

                  <strong>
                    {new Date(
                      /^\d{4}-\d{2}-\d{2}$/.test(event.date)
                        ? `${event.date}T00:00:00`
                        : event.date
                    ).getDate()}
                  </strong>
                </div>

                <div className="upcoming-event-info">
                  <span className="upcoming-event-category">
                    {event.category}
                  </span>

                  <h3>{event.name}</h3>

                  <p>📍 {event.location}</p>
                </div>

                <div className="upcoming-event-arrow">
                  →
                </div>
              </article>
            ))}
          </div>
        )}

      </section>

    </main>
  );
}

export default Profile;
