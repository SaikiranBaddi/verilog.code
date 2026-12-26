import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import SEOHead from '../components/common/SEOHead';

export const NotFoundPage: React.FC = () => {
  return (
    <>
      <SEOHead
        title="404 Page Not Found"
        description="The requested module, study note, or route was not found on verilog.code."
        noindex
      />
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 bg-primary">
        <span className="font-mono text-6xl font-extrabold text-accent mb-2">404</span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-ink mb-3">
          Address Out of Bounds
        </h1>
        <p className="text-sm text-ink-secondary max-w-md mb-8">
          The requested module, study note, or route does not exist in this repository.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm bg-accent hover:bg-accent-hover text-accent-ink transition-colors duration-150"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm bg-surface hover:bg-elevated text-ink border border-edge transition-colors duration-150"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Browse Courses</span>
          </Link>
        </div>
      </div>
    </>
  );
};

export default NotFoundPage;
