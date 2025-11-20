
import React from 'react';
import { useTranslation } from 'react-i18next';

const LanguageSwitcher: React.FC = () => {
  const { i18n, t } = useTranslation();

  const changeLanguage = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
    localStorage.setItem('v3r-lang', lang);
  };

  return (
    <div className="flex items-center">
      <label htmlFor="language-select" className="sr-only">{t('common.language')}</label>
      <div className="relative group">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-brand-dark border border-brand-muted/30 rounded-md cursor-pointer hover:border-brand-gold transition-colors">
            <span className="text-sm text-brand-muted group-hover:text-brand-light uppercase">{i18n.language.split('-')[0]}</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-brand-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
            </svg>
            
            <select
                id="language-select"
                value={i18n.language.split('-')[0]} // handle 'en-US' vs 'en'
                onChange={changeLanguage}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            >
                <option value="en">English</option>
                <option value="es">Español</option>
            </select>
        </div>
      </div>
    </div>
  );
};

export default LanguageSwitcher;
