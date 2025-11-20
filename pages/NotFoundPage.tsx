
import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-brand-dark flex flex-col justify-center items-center text-center px-4">
      <h1 className="text-6xl font-bold text-brand-gold">404</h1>
      <h2 className="text-2xl font-semibold text-brand-light mt-4">Page Not Found</h2>
      <p className="text-brand-muted mt-2">
        Sorry, the page you are looking for does not exist.
      </p>
      <Link
        to="/"
        className="mt-6 px-6 py-2 bg-brand-gold text-brand-dark font-semibold rounded-md hover:bg-opacity-90 transition"
      >
        Go to Dashboard
      </Link>
    </div>
  );
};

export default NotFoundPage;
