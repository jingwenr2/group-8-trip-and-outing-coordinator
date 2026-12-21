import { photoTypes, preparePhoto } from "../utils/preparePhoto";
import { useRef, useState } from "react";
import { inviteLink, readInvite } from "./invite";

import { useParams, Link } from "react-router-dom";
import { events as defaultEvents } from "../data/events";
import "./Events.css";

const mapsKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();

function PhotoEditor({ event, onChange }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const saved = defaultEvents.some(item => item.id === event.id);

  async function selectPhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    setBusy(true);
    setMessage("");
    try {
      const photo = await preparePhoto(file, { maxDimension: 960, maxLength: 550_000 });
      onChange(event.id, photo);
      setMessage("Photo updated.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <input hidden ref={input} type="file" accept={photoTypes.join(",")} onChange={selectPhoto} />
      <button type="button" className="create-button" disabled={busy} onClick={() => input.current.click()}>
        {busy ? "Saving…" : event.photo ? "Change photo" : "Add photo"}
      </button>
      <p>JPEG, PNG or WebP up to 15 MB. Changes apply only {saved ? "in this browser" : "until you refresh"}.</p>
      <span role="status">{message}</span>
    </div>
  );
}

function EventDetails({ onPhotoChange, invite, events = defaultEvents }) {
  const { id } = useParams();

  const [feedback, setFeedback] = useState(null);
  const event = invite ? readInvite(invite, defaultEvents) : events.find(
    (event) => event.id === Number(id)
  );

  const location = event?.location?.trim();
  const mapLink = location
    ? `https://www.google.com/maps/search/?${new URLSearchParams({ api: "1", query: location })}`
    : null;
  const mapEmbed = location && mapsKey
    ? `https://www.google.com/maps/embed/v1/place?${new URLSearchParams({ key: mapsKey, q: location })}`
    : null;

  // Format event date
  function formatDate(date) {
    if (!date) return "";

    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date)
      ? new Date(`${date}T00:00:00`)
      : new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  // Format activity time
  function formatTime(time) {
    if (!time) return "";

    return new Date(
      `2000-01-01T${time}`
    ).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  }

  if (!event) {
    return (
      <main className="event-details-page">
        <h1>Event not found</h1>
        <Link to="/events">Back to Events</Link>
      </main>
    );
  }

  return (
    <main className="event-details-page">
      {/* Back Button */}
      <Link to="/events" className="back-button">
        ← Back to Events
      </Link>

      {/* Event Information */}
      {invite && <p>Shared event invitation</p>}
      <h1>{event.name}</h1>
      <button type="button" className="create-button" onClick={async () => {
        const link = inviteLink(window.location.origin, event, defaultEvents);
        try {
          await navigator.clipboard.writeText(link);
          setFeedback({ link, copied: true });
        } catch {
          setFeedback({ link, copied: false });
        }
      }}>Copy invite link</button>
      <p>Anyone with the link can view the event details and itinerary.
        {!defaultEvents.includes(event) && " This copy excludes uploaded photos and future changes."}
      </p>
      {feedback && <div role="status">
        {feedback.copied ? "Invite link copied!" :
          <label>Copy this invite link manually <input readOnly value={feedback.link} onFocus={e => e.target.select()} /></label>}
      </div>}
      {event.photo && <img className="event-details-photo" src={event.photo} alt="" />}

      {onPhotoChange && <PhotoEditor key={event.id} event={event} onChange={onPhotoChange} />}
      <span className="event-category">
        {event.category}
      </span>

      <p>{event.description}</p>

      <div className="event-details">
        <p>📅 {formatDate(event.date)}</p>
        {location && <p>📍 {location}</p>}
      </div>

      {mapLink && (
        <section className="event-location" aria-labelledby="event-location-heading">
          <h2 id="event-location-heading">Location</h2>
          {mapEmbed && (
            <iframe
              className="event-map"
              title={`Map of ${location}`}
              src={mapEmbed}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          )}
          <a href={mapLink} target="_blank" rel="noopener noreferrer">
            Open in Google Maps
          </a>
        </section>
      )}

      {/* Event Itinerary */}
      <section className="itinerary-section">
        <h2>Event Itinerary</h2>

        {!event.activities || event.activities.length === 0 ? (
          <p className="empty-itinerary">
            No activities have been added to this event yet.
          </p>
        ) : (
          <div className="activity-list">
            {event.activities.map((activity) => (
              <article
                className="activity-card"
                key={activity.id}
              >
                <span className="activity-time">
                  {formatTime(activity.time)}
                </span>

                <div>
                  <h3>{activity.name}</h3>

                  {activity.description && (
                    <p>{activity.description}</p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default EventDetails;
