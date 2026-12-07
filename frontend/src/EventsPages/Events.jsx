
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { events as defaultEvents } from "../data/events";
import { nycOutings } from "../data/nycOutings";
import nycWaterfront from "../assets/nyc-waterfront.jpg";
import "./Events.css";

const boroughs = ["Manhattan", "Brooklyn", "Queens", "Bronx", "Staten Island"];
const interests = ["Food", "Outdoors", "Culture"];

function Events({ events = defaultEvents }) {
  const navigate = useNavigate();
  const [borough, setBorough] = useState("");
  const [interest, setInterest] = useState("");
  const suggestions = nycOutings.filter((outing) =>
    (!borough || outing.borough === borough) && (!interest || outing.category === interest)
  );

  // Format event date
  function formatDate(date) {
    if (!date) return "";

    const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date)
      ? new Date(`${date}T00:00:00`)
      : new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  return (
    <main className="events-page">
      <section className="planned-events" aria-labelledby="planned-events-title">
        <header className="events-header">
          <div>
            <h1 id="planned-events-title">My Events</h1>
            <p>Plan something fun with your friends.</p>
          </div>

          <button
            className="create-button"
            onClick={() => navigate("/events/new")}
          >
            + Add New Event
          </button>
        </header>

        {/* Event Cards */}
        <div className="event-list">
          {events.map((event) => (
            <Link
              to={`/events/${event.id}`}
              className="event-card"
              key={event.id}
            >
              {event.photo && <img className="event-card-photo" src={event.photo} alt="" loading="lazy" />}
              <span className="event-category">
                {event.category}
              </span>

              <h3>{event.name}</h3>

              <p>{event.description}</p>

              {/* Event Date and Location */}
              <div className="event-details">
                <span>📅 {formatDate(event.date)}</span>
                <span>📍 {event.location}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="discovery-hero" aria-labelledby="discovery-title">
        <div className="discovery-hero-copy">
          <h2 id="discovery-title">Find your next NYC outing</h2>
          <p>Pick a borough and an interest to find something to do with friends in New York City.</p>
          <div className="discovery-filters" role="group" aria-label="Filter suggested outings">
            <label>
              Borough
              <select value={borough} onChange={(event) => setBorough(event.target.value)}>
                <option value="">All boroughs</option>
                {boroughs.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label>
              Interest
              <select value={interest} onChange={(event) => setInterest(event.target.value)}>
                <option value="">All interests</option>
                {interests.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
          </div>
        </div>
        <img className="discovery-hero-image" src={nycWaterfront} alt="The Brooklyn Bridge and Manhattan skyline from the waterfront" />
      </section>

      <section className="suggestion-section" aria-labelledby="suggestion-title">
        <div className="suggestion-heading">
          <h2 id="suggestion-title">Suggested outings</h2>
          <p role="status">{suggestions.length} {suggestions.length === 1 ? "idea" : "ideas"}</p>
        </div>
        {suggestions.length ? (
          <ul className="suggestion-list">
            {suggestions.map((outing) => (
              <li className="suggestion-card" key={outing.id}>
                <img className="suggestion-image" src={outing.image} alt="" loading="lazy" />
                <div className="suggestion-card-body">
                  <p className="suggestion-meta">{outing.borough} · {outing.category}</p>
                  <h3>{outing.name}</h3>
                  <p>{outing.description}</p>
                  <Link to="/events/new" state={{ outingId: outing.id }} aria-label={`Plan ${outing.name}`}>
                    Plan this outing <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="suggestion-empty">
            <p>There are no suggestions for that combination yet.</p>
            <button type="button" onClick={() => { setBorough(""); setInterest(""); }}>Clear filters</button>
          </div>
        )}
      </section>

    </main>
  );
}

export default Events;
