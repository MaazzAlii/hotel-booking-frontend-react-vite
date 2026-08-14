import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, isHotelOwner, user, logout } = useAuth();

  return (
    <header className="topbar">
      <Link to="/" className="brand">
        <span className="brand-mark">
          Stay<span>Easy</span>
        </span>
      </Link>
      <nav className="nav-links">
        <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          Search
        </NavLink>
        {isAuthenticated && (
          <NavLink to="/my-bookings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            My Bookings
          </NavLink>
        )}
        {isHotelOwner && (
          <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Owner Dashboard
          </NavLink>
        )}
        {isAuthenticated ? (
          <>
            <span className="nav-link" style={{ color: 'var(--ink)' }}>
              {user?.name}
            </span>
            <button className="btn btn-ghost btn-sm" onClick={logout}>
              Sign out
            </button>
          </>
        ) : (
          <Link to="/login" className="btn btn-primary btn-sm">
            Sign in
          </Link>
        )}
      </nav>
    </header>
  );
}
