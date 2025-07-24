import { useNavigate, useLocation } from 'react-router-dom';

function Sidebar({ preferences, onThemeToggle }) {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { path: '/month', label: 'Month', icon: '📅' },
    { path: '/week', label: 'Week', icon: '📆' },
    { path: '/day', label: 'Day', icon: '📝' }
  ];

  const handleNavigation = (path) => {
    navigate(path);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1>ModernPlanner</h1>
      </div>
      
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <button
            key={item.path}
            className={`nav-button ${isActive(item.path) ? 'active' : ''}`}
            onClick={() => handleNavigation(item.path)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
      
      <div className="sidebar-footer">
        <button 
          className="theme-toggle"
          onClick={onThemeToggle}
          title={`Switch to ${preferences.theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {preferences.theme === 'light' ? '🌙' : '☀️'}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar; 