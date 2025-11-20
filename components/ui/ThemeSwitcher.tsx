import React from 'react';
import { useTheme, Theme } from '../../contexts/ThemeContext';

const ThemeSwitcher: React.FC = () => {
  const { theme, setTheme } = useTheme();

  const handleThemeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setTheme(e.target.value as Theme);
  };

  return (
    <div className="flex items-center">
      <label htmlFor="theme-select" className="sr-only">Select Theme</label>
      <div className="relative group">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-brand-dark border border-brand-muted/30 rounded-md cursor-pointer hover:border-brand-gold transition-colors">
            <span className="text-sm text-brand-muted group-hover:text-brand-light">Theme</span>
            <div className="w-4 h-4 rounded-full border border-brand-muted/50" 
                 style={{ background: theme === 'default' ? '#c9a461' : theme === 'blue' ? '#38bdf8' : theme === 'white' ? '#ffffff' : '#000000' }}>
            </div>
            
            <select
                id="theme-select"
                value={theme}
                onChange={handleThemeChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            >
                <option value="default">Default (Gold)</option>
                <option value="black">OLED Black</option>
                <option value="blue">Midnight Blue</option>
                <option value="white">Light Mode</option>
            </select>
        </div>
      </div>
    </div>
  );
};

export default ThemeSwitcher;