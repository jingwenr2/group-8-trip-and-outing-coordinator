import { useEffect, useState } from "react";
import { useLocation, Routes, Route, Navigate } from "react-router-dom";

import Login from "./AuthPages/Login";
import Signup from "./AuthPages/Signup";
import ResetPassword from "./AuthPages/ResetPassword";
import { endSession, signedInEmail } from "./AuthPages/accounts";
import Events from "./EventsPages/Events";
import EventDetails from "./EventsPages/EventDetails";
import AddNewEvent from "./EventsPages/AddNewEvent";
import ProfilePage from "./ProfilePage/ProfilePage";
import { loadProfile } from "./ProfilePage/profileStorage";
import NavigationTab from "./NavigationTab/NavigationTab";

import { events as initialEvents } from "./data/events";

function App() {
  const [events, setEvents] = useState(() => initialEvents.map(event => {
    try {
      const photo = localStorage.getItem(`groupgo:event-photo:${event.id}`);
      if (photo?.startsWith("data:image/jpeg;base64,")) return { ...event, photo };
    } catch {
      // Browser storage may be disabled.
    }
    return event;
  }));

  function updatePhoto(id, photo) {
    if (initialEvents.some(event => event.id === id)) {
      try {
        localStorage.setItem(`groupgo:event-photo:${id}`, photo);
      } catch {
        throw new Error("Could not save the photo. Check your browser storage.");
      }
    }
    setEvents(current => current.map(event => event.id === id ? { ...event, photo } : event));
  }

  const [email, setEmail] = useState(null);

  useEffect(() => {
    let active = true;
    signedInEmail()
      .then((email) => { if (active) setEmail(email); })
      .catch(() => { if (active) setEmail(""); });
    return () => { active = false; };
  }, []);

  async function login(nextEmail, draft) {
    setEmail(nextEmail);
    try {
      return Boolean(await loadProfile(nextEmail, draft));
    } catch {
      return false;
    }
  }

  async function logout() {
    await endSession();
    setEmail("");
  }

  const { hash } = useLocation();

  function addEvent(newEvent) {
    setEvents((prevEvents) => [...prevEvents, newEvent]);
  }

  return (
    <Routes>
      <Route path="/" element={hash.startsWith("#invite=") ? <EventDetails key={hash} invite={hash} /> : <Navigate to="/login" replace />} />

      <Route path="/login" element={<Login onLogin={login} />} />
      <Route path="/signup" element={<Signup onLogin={login} />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/profile" element={email === null ? <p role="status">Checking your session…</p> : email
        ? <>
          <NavigationTab email={email} onLogout={logout} />
          <ProfilePage key={email} email={email} events={events} />
        </>
        : <Navigate to="/login" replace />} />

      <Route
        path="/events"
        element={<>
          <NavigationTab email={email} onLogout={logout} />
          <Events events={events} />
        </>}
      />

      <Route
        path="/events/new"
        element={<AddNewEvent onCreateEvent={addEvent} />}
      />

      <Route
        path="/events/:id"
        element={<EventDetails events={events} onPhotoChange={updatePhoto} />}
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;
