import React from 'react';
import { settings } from '../lib/settings';
import { useNavigate } from 'react-router-dom';

interface NavbarProps {
  isAuthenticated?: boolean;
  onLogout?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ isAuthenticated = false, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    }
    navigate('/login');
  };

  return (
    <nav 
      className="navbar"
      style={{
        backgroundColor: 'var(--color-background)',
        borderBottom: `1px solid var(--color-border)`,
        padding: 'var(--spacing-sm) var(--spacing-lg)',
        fontFamily: 'var(--font-family)',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}
    >
      <div 
        className="navbar-container"
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        {/* Logo and App Name */}
        <div 
          className="navbar-brand"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-sm)',
            cursor: 'pointer'
          }}
          onClick={() => navigate('/dashboard')}
        >
          <img
            src={settings.logo.src}
            alt={settings.logo.alt}
            style={{
              width: settings.logo.width,
              height: settings.logo.height,
              borderRadius: 'var(--radius-medium)'
            }}
          />
          <h1
            style={{
              margin: 0,
              fontSize: 'var(--font-size-h3)',
              fontWeight: 'var(--font-weight-bold)',
              color: 'var(--color-text)',
              lineHeight: 'var(--line-height-tight)'
            }}
          >
            {settings.appName}
          </h1>
        </div>

        {/* Navigation Menu */}
        <div 
          className="navbar-menu"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--spacing-md)'
          }}
        >
          {isAuthenticated ? (
            <>
              <button
                className="nav-button"
                onClick={() => navigate('/dashboard')}
                style={{
                  padding: 'var(--spacing-sm) var(--spacing-md)',
                  backgroundColor: 'var(--color-surface)',
                  border: `1px solid var(--color-border)`,
                  borderRadius: 'var(--radius-medium)',
                  color: 'var(--color-text)',
                  fontSize: 'var(--font-size-base)',
                  fontWeight: 'var(--font-weight-medium)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-primary)';
                  e.currentTarget.style.color = 'white';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-surface)';
                  e.currentTarget.style.color = 'var(--color-text)';
                }}
              >
                Dashboard
              </button>

              <button
                className="nav-button"
                onClick={() => navigate('/settings')}
                style={{
                  padding: 'var(--spacing-sm) var(--spacing-md)',
                  backgroundColor: 'var(--color-surface)',
                  border: `1px solid var(--color-border)`,
                  borderRadius: 'var(--radius-medium)',
                  color: 'var(--color-text)',
                  fontSize: 'var(--font-size-base)',
                  fontWeight: 'var(--font-weight-medium)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-primary)';
                  e.currentTarget.style.color = 'white';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-surface)';
                  e.currentTarget.style.color = 'var(--color-text)';
                }}
              >
                Settings
              </button>

              <button
                className="nav-button logout-button"
                onClick={handleLogout}
                style={{
                  padding: 'var(--spacing-sm) var(--spacing-md)',
                  backgroundColor: 'var(--color-accent)',
                  border: 'none',
                  borderRadius: 'var(--radius-medium)',
                  color: 'white',
                  fontSize: 'var(--font-size-base)',
                  fontWeight: 'var(--font-weight-medium)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.opacity = '0.8';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.opacity = '1';
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                className="nav-button"
                onClick={() => navigate('/login')}
                style={{
                  padding: 'var(--spacing-sm) var(--spacing-md)',
                  backgroundColor: 'transparent',
                  border: `1px solid var(--color-primary)`,
                  borderRadius: 'var(--radius-medium)',
                  color: 'var(--color-primary)',
                  fontSize: 'var(--font-size-base)',
                  fontWeight: 'var(--font-weight-medium)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = 'var(--color-primary)';
                  e.currentTarget.style.color = 'white';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = 'var(--color-primary)';
                }}
              >
                Login
              </button>

              <button
                className="nav-button signup-button"
                onClick={() => navigate('/signup')}
                style={{
                  padding: 'var(--spacing-sm) var(--spacing-md)',
                  backgroundColor: 'var(--color-primary)',
                  border: 'none',
                  borderRadius: 'var(--radius-medium)',
                  color: 'white',
                  fontSize: 'var(--font-size-base)',
                  fontWeight: 'var(--font-weight-medium)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.opacity = '0.8';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.opacity = '1';
                }}
              >
                Sign Up
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
