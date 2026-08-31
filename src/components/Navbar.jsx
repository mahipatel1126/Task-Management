import { Link, useLocation } from "react-router-dom";

function Navbar({ isDarkMode, onToggleTheme }) {
  const location = useLocation();

  return (
    <nav className="navbar-container">
      <div className="navbar-links-group">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
          Home
        </Link>
        <span className="nav-separator">|</span>
        <Link to="/projects" className={`nav-link ${location.pathname === '/projects' ? 'active' : ''}`}>
          Projects
        </Link>
        <span className="nav-separator">|</span>
        <Link to="/task-manager" className={`nav-link ${location.pathname === '/task-manager' ? 'active' : ''}`}>
          Task Manager
        </Link>
        <span className="nav-separator">|</span>
        <Link to="/contact" className={`nav-link ${location.pathname === '/contact' ? 'active' : ''}`}>
          Contact
        </Link>
      </div>
      <div className="navbar-actions-group">
        <button onClick={onToggleTheme} className="theme-toggle-btn">
          [ {isDarkMode ? "Light Mode" : "Dark Mode"} ]
        </button>
      </div>
    </nav>
  );
}

export default Navbar;