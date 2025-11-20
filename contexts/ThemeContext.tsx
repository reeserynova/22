
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Theme = 'default' | 'black' | 'blue' | 'white';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const themes: Record<Theme, Record<string, string>> = {
  default: {
    '--brand-gold': '201 164 97',   // #c9a461
    '--brand-dark': '17 17 17',     // #111111
    '--brand-surface': '29 29 29',  // #1d1d1d
    '--brand-light': '245 245 245', // #f5f5f5
    '--brand-muted': '163 163 163', // #a3a3a3
  },
  black: {
    '--brand-gold': '201 164 97',   // Keep Gold accent
    '--brand-dark': '0 0 0',        // Pure Black
    '--brand-surface': '18 18 18',  // Very dark gray
    '--brand-light': '255 255 255', // Pure White
    '--brand-muted': '136 136 136', // Gray
  },
  blue: {
    '--brand-gold': '56 189 248',   // Sky Blue 400
    '--brand-dark': '15 23 42',     // Slate 900
    '--brand-surface': '30 41 59',  // Slate 800
    '--brand-light': '248 250 252', // Slate 50
    '--brand-muted': '148 163 184', // Slate 400
  },
  white: {
    '--brand-gold': '37 99 235',    // Blue 600 (High contrast)
    '--brand-dark': '243 244 246',  // Gray 100 (Background)
    '--brand-surface': '255 255 255', // White (Cards)
    '--brand-light': '17 24 39',    // Gray 900 (Text)
    '--brand-muted': '107 114 128', // Gray 500
  }
};

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('default');

  useEffect(() => {
    // Load saved theme from local storage if available
    const savedTheme = localStorage.getItem('v3r-theme') as Theme;
    if (savedTheme && themes[savedTheme]) {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const themeVariables = themes[theme];

    Object.entries(themeVariables).forEach(([property, value]) => {
      root.style.setProperty(property, value as string);
    });

    localStorage.setItem('v3r-theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
