import React, { createContext, useState, useEffect, useContext } from 'react';

const ThemeContext = createContext();

const colorSchemes = {
  indigo: {
    primary: '#6366f1',
    primaryHover: '#4f46e5',
    accent: '#8b5cf6'
  },
  violet: {
    primary: '#8b5cf6',
    primaryHover: '#7c3aed',
    accent: '#d946ef'
  },
  rose: {
    primary: '#f43f5e',
    primaryHover: '#e11d48',
    accent: '#ec4899'
  },
  green: {
    primary: '#10b981',
    primaryHover: '#059669',
    accent: '#14b8a6'
  },
  orange: {
    primary: '#f97316',
    primaryHover: '#ea580c',
    accent: '#eab308'
  }
};

export const ThemeProvider = ({ children }) => {
  const [themeMode, setThemeMode] = useState(localStorage.getItem('themeMode') || 'dark');
  const [colorHue, setColorHue] = useState(localStorage.getItem('colorHue') || 'indigo');

  useEffect(() => {
    // Save to localStorage
    localStorage.setItem('themeMode', themeMode);
    localStorage.setItem('colorHue', colorHue);

    // Apply color scheme variables
    const activeColors = colorSchemes[colorHue] || colorSchemes.indigo;
    document.documentElement.style.setProperty('--primary', activeColors.primary);
    document.documentElement.style.setProperty('--primary-hover', activeColors.primaryHover);
    document.documentElement.style.setProperty('--accent', activeColors.accent);

    // Apply Light/Dark mode variables
    if (themeMode === 'light') {
      document.documentElement.style.setProperty('--background', '#f1f5f9');
      document.documentElement.style.setProperty('--surface', 'rgba(255, 255, 255, 0.7)');
      document.documentElement.style.setProperty('--text', '#0f172a');
      document.documentElement.style.setProperty('--text-muted', '#64748b');
      document.documentElement.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.6)');
      document.documentElement.style.setProperty('--glass-border', 'rgba(15, 23, 42, 0.08)');
      document.documentElement.style.setProperty('--shadow', '0 8px 32px 0 rgba(148, 163, 184, 0.15)');
      document.body.style.background = 'radial-gradient(circle at top right, #cbd5e1, #f1f5f9)';
    } else {
      document.documentElement.style.setProperty('--background', '#0f172a');
      document.documentElement.style.setProperty('--surface', 'rgba(30, 41, 59, 0.7)');
      document.documentElement.style.setProperty('--text', '#f8fafc');
      document.documentElement.style.setProperty('--text-muted', '#94a3b8');
      document.documentElement.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.05)');
      document.documentElement.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.1)');
      document.documentElement.style.setProperty('--shadow', '0 8px 32px 0 rgba(0, 0, 0, 0.37)');
      document.body.style.background = 'radial-gradient(circle at top right, #1e293b, #0f172a)';
    }
  }, [themeMode, colorHue]);

  const toggleThemeMode = () => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const switchColorHue = (hue) => {
    if (colorSchemes[hue]) {
      setColorHue(hue);
    }
  };

  return (
    <ThemeContext.Provider value={{ themeMode, colorHue, toggleThemeMode, switchColorHue, colorSchemes }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
