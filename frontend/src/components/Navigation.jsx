import { useNavigate, useLocation } from 'react-router-dom';

function Navigation() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="navbar-brand" onClick={() => navigate('/dashboard')}>
          <span className="brand-icon">👥</span>
          <span className="brand-text">HRMS</span>
        </div>
        <div className="navbar-menu">
          <button
            className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
            onClick={() => navigate('/dashboard')}
          >
            Dashboard
          </button>
          <button
            className={`nav-link ${isActive('/employees') ? 'active' : ''}`}
            onClick={() => navigate('/employees')}
          >
            Employees
          </button>
          <button
            className={`nav-link ${isActive('/teams') ? 'active' : ''}`}
            onClick={() => navigate('/teams')}
          >
            Teams
          </button>
          <button
            className={`nav-link ${isActive('/logs') ? 'active' : ''}`}
            onClick={() => navigate('/logs')}
          >
            Logs
          </button>
          <button className="nav-link logout" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navigation;

