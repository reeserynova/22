
import React from 'react';
import useAuth from '../../hooks/useAuth';
import ThemeSwitcher from '../ui/ThemeSwitcher';
import LanguageSwitcher from '../ui/LanguageSwitcher';
import { useTranslation } from 'react-i18next';

interface NavbarProps {
    onMenuClick: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const { t } = useTranslation();

  return (
    <header className="bg-brand-surface shadow-md p-4 flex justify-between md:justify-end items-center transition-colors duration-300">
       {/* Hamburger Menu for mobile */}
       <div className="md:hidden">
         <button onClick={onMenuClick} className="text-brand-muted focus:outline-none focus:text-brand-light">
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 6H20M4 12H20M4 18H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
         </button>
       </div>

      <div className="flex items-center gap-4">
        <LanguageSwitcher />
        <ThemeSwitcher />
        
        <div className="hidden sm:flex items-center">
          <span className="text-brand-muted mr-4 text-sm sm:text-base">{t('common.welcome')}, {user?.name}</span>
          <button
            onClick={logout}
            className="px-3 py-1 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
          >
            {t('common.logout')}
          </button>
        </div>
        {/* Mobile logout icon/button simplified if needed, but keeping text for now as per original */}
        <div className="sm:hidden">
            <button
            onClick={logout}
            className="p-2 text-red-500 hover:bg-brand-dark rounded-full"
            title={t('common.logout')}
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
            </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;