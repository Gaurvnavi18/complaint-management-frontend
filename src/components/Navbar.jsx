import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, User, LayoutDashboard, FileText, Shield, Sun, Moon, Globe, Palette, Settings } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const Navbar = ({ user, setUser }) => {
  const navigate = useNavigate();
  const { locale, switchLanguage, t } = useLanguage();
  const { themeMode, colorHue, toggleThemeMode, switchColorHue, colorSchemes } = useTheme();
  const [showColorPicker, setShowColorPicker] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  };

  return (
    <nav className="glass" style={{
      position: 'sticky',
      top: '1rem',
      margin: '1rem',
      padding: '0.8rem 2rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      zIndex: 1000
    }}>
      <Link to="/" style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)', textDecoration: 'none' }}>
        <span style={{ color: 'var(--text)' }}>Support Portal</span>
      </Link>

      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        {/* Navigation Links */}
        {user ? (
          <>
            <Link to="/dashboard" className="nav-link">
              <LayoutDashboard size={18} /> {t('navDashboard')}
            </Link>
            <Link to="/view-complaints" className="nav-link">
              <FileText size={18} /> {t('navView')}
            </Link>
            {(user.role === 'admin' || user.role === 'staff') && (
              <Link to="/admin" className="nav-link" style={{ color: 'var(--secondary)' }}>
                <Shield size={18} /> {t('navAdmin')} {user.role === 'staff' && "(Staff)"}
              </Link>
            )}
          </>
        ) : (
          <Link to="/" className="nav-link">
            {t('navHome')}
          </Link>
        )}

        {/* Global Controls: Language & Theme Customizer */}
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', borderLeft: '1px solid var(--glass-border)', paddingLeft: '1rem' }}>
          
          {/* Language Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', position: 'relative' }}>
            <Globe size={16} color="var(--text-muted)" />
            <select 
              value={locale} 
              onChange={(e) => switchLanguage(e.target.value)}
              style={{
                background: 'transparent',
                color: 'var(--text)',
                border: 'none',
                outline: 'none',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: '600'
              }}
            >
              <option value="en" style={{ background: 'var(--background)', color: 'var(--text)' }}>EN</option>
              <option value="hi" style={{ background: 'var(--background)', color: 'var(--text)' }}>हिन्दी</option>
              <option value="mr" style={{ background: 'var(--background)', color: 'var(--text)' }}>मराठी</option>
            </select>
          </div>

          {/* Theme Mode Toggle */}
          <button 
            onClick={toggleThemeMode} 
            className="btn" 
            style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '50%', border: 'none', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title="Toggle Light/Dark Mode"
          >
            {themeMode === 'dark' ? <Sun size={16} color="#eab308" /> : <Moon size={16} color="#6366f1" />}
          </button>

          {/* Theme Accent Color Swatches */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', position: 'relative' }}>
            <button 
              onClick={() => setShowColorPicker(!showColorPicker)} 
              className="btn" 
              style={{ background: 'rgba(255,255,255,0.05)', padding: '0.5rem', borderRadius: '50%', border: 'none', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
              title="Theme Color Scheme"
            >
              <Palette size={16} color="var(--primary)" />
            </button>
            
            {showColorPicker && (
              <div className="glass" style={{
                position: 'absolute',
                top: '2.8rem',
                right: 0,
                display: 'flex',
                gap: '0.5rem',
                padding: '0.6rem',
                zIndex: 1010,
                boxShadow: 'var(--shadow)'
              }}>
                {Object.keys(colorSchemes).map((hue) => (
                  <button
                    key={hue}
                    onClick={() => {
                      switchColorHue(hue);
                      setShowColorPicker(false);
                    }}
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      border: colorHue === hue ? '2px solid white' : 'none',
                      cursor: 'pointer',
                      background: colorSchemes[hue].primary,
                      boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
                    }}
                    title={hue.charAt(0).toUpperCase() + hue.slice(1)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* User Account Info */}
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderLeft: '1px solid var(--glass-border)', paddingLeft: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', fontSize: '0.8rem' }}>
              <span style={{ fontWeight: '600', color: 'var(--text)' }}>{user.name}</span>
              <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{user.role.toUpperCase()}</span>
            </div>
            <button onClick={handleLogout} className="btn" style={{ background: 'transparent', padding: '0.5rem', border: 'none' }} title={t('navLogout')}>
              <LogOut size={16} color="#ef4444" />
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <Link to="/login" className="btn glass" style={{ textDecoration: 'none', color: 'var(--text)', fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
              {t('navLogin')}
            </Link>
            <Link to="/register" className="btn btn-primary" style={{ textDecoration: 'none', fontSize: '0.85rem', padding: '0.5rem 1rem' }}>
              {t('navRegister')}
            </Link>
          </div>
        )}
      </div>

      <style>{`
        .nav-link {
          text-decoration: none;
          color: var(--text-muted);
          display: flex;
          align-items: center;
          gap: 0.4rem;
          font-weight: 500;
          font-size: 0.9rem;
          transition: color 0.3s, transform 0.2s;
        }
        .nav-link:hover {
          color: var(--primary);
          transform: translateY(-1px);
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
