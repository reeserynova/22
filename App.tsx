import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import useAuth from './hooks/useAuth';
import Layout from './components/layout/Layout';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import DocumentCenterPage from './pages/DocumentCenterPage';
import DoctorDirectoryPage from './pages/DoctorDirectoryPage';
import DoctorProfilePage from './pages/DoctorProfilePage';
import ConsultationPage from './pages/ConsultationPage';
import SymptomCheckerPage from './pages/SymptomCheckerPage';
import MedicationPage from './pages/MedicationPage';
import OfficeSummaryPage from './pages/OfficeSummaryPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';
import GamesPage from './pages/GamesPage';

// A wrapper component to protect routes that require authentication.
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="flex items-center justify-center h-screen"><div className="text-brand-light">Loading...</div></div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  // If user is logged in but hasn't completed onboarding, redirect them.
  if (!user.onboardingComplete) {
      return <Navigate to="/onboarding" replace />;
  }
  
  return <>{children}</>;
};

// A wrapper for the onboarding route itself.
const OnboardingRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) {
      return <div className="flex items-center justify-center h-screen"><div className="text-brand-light">Loading...</div></div>;
    }
  
    if (!user) {
      return <Navigate to="/login" replace />;
    }
    
    // If user has already completed onboarding, send them to the dashboard.
    if (user.onboardingComplete) {
        return <Navigate to="/" replace />;
    }
    
    return <>{children}</>;
}


// Main App component with routing logic
const App: React.FC = () => {
  return (
    <AuthProvider>
      <ThemeProvider>
        <HashRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route 
              path="/onboarding"
              element={
                <OnboardingRoute>
                  <OnboardingPage />
                </OnboardingRoute>
              }
            />
            <Route 
              path="/" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <DashboardPage />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/documents" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <DocumentCenterPage />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/doctors" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <DoctorDirectoryPage />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/doctors/:id" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <DoctorProfilePage />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/consultation/:id" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <ConsultationPage />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/symptom-checker" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <SymptomCheckerPage />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/medications" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <MedicationPage />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/office-summary" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <OfficeSummaryPage />
                  </Layout>
                </ProtectedRoute>
              } 
            />
             <Route 
              path="/games" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <GamesPage />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/profile" 
              element={
                <ProtectedRoute>
                  <Layout>
                    <ProfilePage />
                  </Layout>
                </ProtectedRoute>
              } 
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </HashRouter>
      </ThemeProvider>
    </AuthProvider>
  );
};

export default App;