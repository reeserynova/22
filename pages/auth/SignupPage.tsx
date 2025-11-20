
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

// SVG Icons for role selection
const PatientIcon: React.FC = () => (
    <svg className="w-8 h-8 mx-auto mb-2 text-brand-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
);

const DoctorIcon: React.FC = () => (
    <svg className="w-8 h-8 mx-auto mb-2 text-brand-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
);


const SignupPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});
  
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { signup } = useAuth();

  const validateForm = (): boolean => {
    const errors: typeof fieldErrors = {};
    let isValid = true;

    if (!name.trim()) {
      errors.name = 'Full Name is required';
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      errors.email = 'Email is required';
      isValid = false;
    } else if (!emailRegex.test(email)) {
      errors.email = 'Please enter a valid email address';
      isValid = false;
    }

    if (!password) {
      errors.password = 'Password is required';
      isValid = false;
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
      isValid = false;
    }

    setFieldErrors(errors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'doctor') return;
    
    setError('');
    setFieldErrors({});

    const isFormValid = validateForm();

    if (!agreedToTerms) {
        setError('You must agree to the Terms of Service and Privacy Policy to create an account.');
        return;
    }

    if (!isFormValid) return;

    setIsLoading(true);
    try {
      await signup(name, email, password);
      // If signup was successful but no session is active (e.g. email confirmation required),
      // the user will be redirected to login by the ProtectedRoute or we can inform them here.
      navigate('/');
    } catch (err: any) {
      console.error("Signup error:", err);
      setError(err.message || 'Failed to create an account. Please try again.');
      setIsLoading(false);
    }
  };

  const roleButtonClasses = (selectedRole: 'patient' | 'doctor') =>
    `w-full text-center p-4 rounded-lg border-2 transition-all duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-gold dark:focus:ring-offset-brand-dark ${
      role === selectedRole
        ? 'bg-brand-gold/10 border-brand-gold'
        : 'border-brand-muted/30 hover:border-brand-muted/60 bg-brand-surface/50'
    }`;

  return (
    <div className="min-h-screen bg-brand-dark text-brand-light flex items-center justify-center p-4">
      <div className="w-full max-w-4xl flex rounded-2xl shadow-2xl overflow-hidden bg-brand-surface">

        {/* Form Section */}
        <div className="w-full lg:w-1/2 p-8 sm:p-12">
          <div className="text-center lg:text-left mb-8">
             <h1 className="text-3xl sm:text-4xl font-bold text-brand-light mb-2">Create Account</h1>
             <p className="text-brand-muted">Join V3R Health to manage your wellness journey.</p>
          </div>
          
          {/* Role Selector */}
          <div>
            <p className="text-sm font-medium text-brand-muted mb-3">Choose your role:</p>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <button onClick={() => setRole('patient')} className={roleButtonClasses('patient')}>
                <PatientIcon />
                <span className="font-semibold text-brand-light">I'm a Patient</span>
              </button>
              <button onClick={() => setRole('doctor')} className={roleButtonClasses('doctor')}>
                <DoctorIcon />
                <span className="font-semibold text-brand-light">I'm a Doctor</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {error && <p className="text-red-400 text-sm text-center bg-red-500/10 p-2 rounded-md">{error}</p>}
            
            <Input
              id="name"
              label="Full Name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={role === 'doctor'}
              error={fieldErrors.name}
            />
            <Input
              id="email"
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={role === 'doctor'}
              error={fieldErrors.email}
            />
            <Input
              id="password"
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={role === 'doctor'}
              error={fieldErrors.password}
            />

            {/* Terms and Conditions Checkbox */}
            <div className="flex items-start mt-2">
                <div className="flex items-center h-5">
                    <input
                        id="terms"
                        name="terms"
                        type="checkbox"
                        checked={agreedToTerms}
                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                        className="w-4 h-4 border border-brand-muted/30 rounded bg-brand-surface text-brand-gold focus:ring-1 focus:ring-brand-gold focus:ring-offset-0 cursor-pointer"
                        disabled={role === 'doctor'}
                    />
                </div>
                <div className="ml-3 text-sm">
                    <label htmlFor="terms" className="text-brand-muted">
                        I agree to the{' '}
                        <a href="#" className="text-brand-gold hover:underline hover:text-brand-light transition-colors">Terms of Service</a>
                        {' '}and{' '}
                        <a href="#" className="text-brand-gold hover:underline hover:text-brand-light transition-colors">Privacy Policy</a>
                    </label>
                </div>
            </div>
            
            <Button 
              type="submit" 
              className="w-full !py-3 text-base" 
              isLoading={isLoading} 
              disabled={role === 'doctor'}
            >
              {role === 'patient' ? 'Sign Up' : 'Coming Soon'}
            </Button>

            {role === 'doctor' && (
              <div className="text-center text-sm text-yellow-300 p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
                <p>
                  Doctor sign-ups are currently unavailable but will be launching soon. We're excited to have you join our network!
                </p>
              </div>
            )}

            <p className="text-center text-sm text-brand-muted">
              Already have an account?{' '}
              <Link to="/login" className="font-medium text-brand-gold hover:text-opacity-80 hover:underline">
                Log in
              </Link>
            </p>
          </form>
        </div>

        {/* Branding Section */}
        <div className="hidden lg:flex w-1/2 items-center justify-center bg-brand-dark p-12 relative overflow-hidden">
            <div className="z-10 text-center">
                 <h2 className="text-4xl font-bold text-brand-light leading-tight">Your Health, <br /> Connected.</h2>
                 <p className="mt-4 text-brand-muted max-w-sm">
                    Access your records, consult with doctors, and take control of your health, all in one place.
                 </p>
            </div>
            {/* Abstract Background */}
            <div className="absolute top-0 left-0 w-full h-full opacity-10">
                <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="a" patternUnits="userSpaceOnUse" width="40" height="40" patternTransform="scale(2) rotate(45)"><rect x="0" y="0" width="100%" height="100%" fill="none"/><path d="M10-10v40M30-10v40" stroke="#c9a461" strokeWidth="1"/></pattern></defs><rect width="800%" height="800%" transform="translate(0,0)" fill="url(#a)"/></svg>
            </div>
             <div className="absolute -bottom-32 -left-20 w-80 h-80 border-4 rounded-full border-opacity-30 border-brand-gold"></div>
             <div className="absolute -top-40 -right-0 w-80 h-80 border-4 rounded-full border-opacity-30 border-brand-gold"></div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
