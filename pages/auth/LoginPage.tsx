
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useAuth from '../../hooks/useAuth';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import LanguageSwitcher from '../../components/ui/LanguageSwitcher';
import CalendlyEmbed from '../../components/CalendlyEmbed';

const V3R_LOGO_BASE64 = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/4QBmRXhpZgAATU0AKgAAAAgABgESAAMAAAABAAEAAAEaAAUAAAABAAAAVgEbAAUAAAABAAAAXgEoAAMAAAABAAIAAAITAAMAAAABAAEAAIdpAAQAAAABAAAAZgAAAAAAAABgAAAAAQAAAGAAAAABU2hvd3VwIFByZXZpZXcgMi4xLjIuMAAAACWIBAABAAAAAQAAAAKYBAABAAAAAQAAAJAAAABBU0NJSQAAADEzNTR4MTM1NAAyMDI0OjA3OjI5IDE1OjA0OjEwAAAAA6ABAAMAAAABAAEAAKACAAQAAAABAAAFR6ADAAQAAAABAAAFRwAAAAAAAAAABgEDAAMAAAABAAYAAAEaAAUAAAABAAABIgEbAAUAAAABAAABKgEoAAMAAAABAAIAAAIBAAQAAAABAAABMgICAAQAAAABAAAGoQAAAAAAAABIAAAAAQAAAEgAAAAB/9j/2wBDAAIBAQEBAQIBAQECAgICAgQDAgICAgUEBAMEBgUGBgYFBgYGBwkIBgcJBwYGCAsICQoKCgoKBggLDAsKDAkKCgr/2wBDAQICAgICAgUDAwUKBwYHCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgr/wAARCAJACQMBIgACEQEDEQH/xAAfAAABBQEBAQEBAQAAAAAAAAAAAQIDBAUGBwgJCgv/xAC1EAACAQMDAgQDBQUEBAAAAX0BAgMABBEFEiExQQYTUWEHInEUMoGRoQgjQrHBFVLR8CQzYnKCCQoWFxgZGiUmJygpKjQ1Njc4OTpFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/xAC1EQACAQIEBAMEBwUEBAABAncAAQIDEQQFITEGEkFRB2FxEyIygQgUQpGhscEJIzNS8BVictEKFiQ04SXxFxgZGiYnKCkqNTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqCg4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2dri4+Tl5ufo6ery8/T19vf4+fr/2gAMAwEAAhEDEQA/AP1TooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigA-I";


// --- SVG Icons for Landing Page ---
const DocumentUploadIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-4 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
  </svg>
);
const SymptomCheckerIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-4 text-brand-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
  </svg>
);
const MedicationIcon: React.FC = () => (
    <svg className="h-10 w-10 mb-4 text-brand-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 2l-2.4 2.4m-3.2-1.6L12 6.2V12m0 0l-3.4 3.4m3.4-3.4L18 12m-6-5.8V12m0 0L6.2 18 3 21l8.4-8.4L15 9.8" /></svg>
);

const TrustIcon: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex items-center text-brand-muted">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
    <span>{children}</span>
  </div>
);

// --- Login Form Component ---

const LoginForm: React.FC = () => {
    const { t } = useTranslation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
          await login(email, password);
          // Navigation is handled by the useEffect in LoginPage or ProtectedRoute, 
          // but explicit navigate ensures we move if user state updates fast
          navigate('/');
        } catch (err) {
          console.error(err);
          setError(t('login.failed'));
          setIsLoading(false);
        }
    };

    const handleDemoLogin = async () => {
        setError('');
        setIsLoading(true);
        try {
            await login('demo@v3r.health', 'demo123');
            navigate('/');
        } catch (err) {
            console.error(err);
            setError(t('login.failed'));
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {error && <p className="text-red-500 text-sm text-center bg-red-500/10 p-2 rounded">{error}</p>}
            <Input
              id="email"
              label={t('login.emailLabel')}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
            <Input
              id="password"
              label={t('login.passwordLabel')}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <Button type="submit" className="w-full" isLoading={isLoading}>
              {t('login.submit')}
            </Button>
            
            <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-brand-muted/30"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-brand-surface text-brand-muted">{t('common.or')}</span>
                </div>
            </div>

            <Button 
                type="button" 
                variant="secondary" 
                className="w-full border-brand-gold text-brand-gold hover:bg-brand-gold hover:text-brand-dark" 
                onClick={handleDemoLogin} 
                isLoading={isLoading}
            >
                {t('login.demoButton')}
            </Button>

            <p className="text-center text-sm text-brand-muted mt-4">
              {t('login.noAccount')}{' '}
              <Link to="/signup" className="font-medium text-brand-gold hover:text-opacity-80">
                {t('login.signupLink')}
              </Link>
            </p>
        </form>
    );
}

// --- Main Landing Page ---

const LoginPage: React.FC = () => {
    const { t } = useTranslation();
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();

    // Redirect if already logged in to prevent getting stuck on landing page
    useEffect(() => {
        if (user) {
            navigate('/');
        }
    }, [user, navigate]);

    return (
        <div className="bg-brand-dark text-brand-light min-h-screen overflow-x-hidden">
            {/* Header */}
            <header className="p-4 container mx-auto flex justify-between items-center">
                <Link to="/login">
                    <img src={V3R_LOGO_BASE64} alt="V3R Logo" className="h-8" />
                </Link>
                <div className="flex gap-4">
                    <LanguageSwitcher />
                    <Button variant="secondary" onClick={() => setIsLoginModalOpen(true)}>{t('common.login')}</Button>
                </div>
            </header>

            {/* Hero Section */}
            <main className="container mx-auto px-4 py-16 sm:py-24 text-center">
                <h2 
                    className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-brand-light fade-in-up"
                    style={{ animationDelay: '200ms' }}
                >
                    {t('landing.heroTitle')}
                </h2>
                <p 
                    className="mt-6 max-w-3xl mx-auto text-lg sm:text-xl text-brand-muted fade-in-up"
                    style={{ animationDelay: '400ms' }}
                >
                    {t('landing.heroSubtitle')}
                </p>
                <div 
                    className="mt-8 flex flex-col sm:flex-row justify-center gap-4 fade-in-up"
                    style={{ animationDelay: '600ms' }}
                >
                    <Button 
                        variant="primary" 
                        className="w-full sm:w-auto px-8 py-3 text-lg"
                        onClick={() => navigate('/signup')}
                    >
                        {t('landing.getStarted')}
                    </Button>
                    
                    {/* Added Book a Call Button */}
                    <Button 
                        className="w-full sm:w-auto px-8 py-3 text-lg bg-green-600 hover:bg-green-700 text-white border-none shadow-lg hover:shadow-green-500/40 focus:ring-green-500"
                        onClick={() => setIsBookingModalOpen(true)}
                    >
                        Book a Call
                    </Button>

                    <Button variant="secondary" className="w-full sm:w-auto px-8 py-3 text-lg" onClick={() => setIsLoginModalOpen(true)}>
                        {t('landing.demoLogin')}
                    </Button>
                </div>
            </main>

            {/* Trust Bar */}
            <section className="bg-brand-surface py-8">
                <div className="container mx-auto flex justify-center items-center gap-4 sm:gap-8 flex-wrap px-4">
                    <TrustIcon>{t('landing.trust.verified')}</TrustIcon>
                    <TrustIcon>{t('landing.trust.secure')}</TrustIcon>
                    <TrustIcon>{t('landing.trust.hipaa')}</TrustIcon>
                </div>
            </section>

            {/* Features Section */}
            <section className="container mx-auto px-4 py-16 sm:py-24">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
                    <div className="flex flex-col items-center">
                        <DocumentUploadIcon />
                        <h3 className="text-xl font-semibold">{t('landing.features.docs.title')}</h3>
                        <p className="mt-2 text-brand-muted">{t('landing.features.docs.desc')}</p>
                    </div>
                    <div className="flex flex-col items-center">
                        <SymptomCheckerIcon />
                        <h3 className="text-xl font-semibold">{t('landing.features.symptoms.title')}</h3>
                        <p className="mt-2 text-brand-muted">{t('landing.features.symptoms.desc')}</p>
                    </div>
                    <div className="flex flex-col items-center">
                        <MedicationIcon />
                        <h3 className="text-xl font-semibold">{t('landing.features.meds.title')}</h3>
                        <p className="mt-2 text-brand-muted">{t('landing.features.meds.desc')}</p>
                    </div>
                </div>
            </section>

            {/* Login Modal */}
            <Modal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} title={t('common.login')}>
                <LoginForm />
            </Modal>
            
            {/* Booking Modal */}
            <CalendlyEmbed 
                isOpen={isBookingModalOpen}
                onClose={() => setIsBookingModalOpen(false)}
                url="https://calendly.com/"
            />
            
            <style>{`
              @keyframes fadeInUp {
                from {
                  opacity: 0;
                  transform: translateY(20px);
                }
                to {
                  opacity: 1;
                  transform: translateY(0);
                }
              }
              .fade-in-up {
                animation: fadeInUp 0.8s ease-out forwards;
                opacity: 0; /* Initial state */
              }
            `}</style>
        </div>
    );
};

export default LoginPage;
