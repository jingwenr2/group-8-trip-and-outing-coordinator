import { NavLink, useNavigate } from "react-router-dom";
import "./NavigationTab.css";

function NavigationTab({ email, onLogout }) {
  const navigate = useNavigate();

  async function logout() {
    await onLogout();
    navigate("/login");
  }

  return (
    <nav className="navigation-tab" aria-label="Main navigation">
      <span className="navigation-brand">GroupGo</span>
      <div className="navigation-links">
        <NavLink to="/events">Events</NavLink>
        <details className="navigation-profile-dropdown">
          <summary>Profile</summary>
          <div className="navigation-profile-menu">
            <NavLink to="/profile">My Profile</NavLink>
            {email && onLogout && (
              <button type="button" onClick={logout}>
                Log Out
              </button>
            )}
          </div>
        </details>
      </div>
    </nav>
  );
}

export default NavigationTab;