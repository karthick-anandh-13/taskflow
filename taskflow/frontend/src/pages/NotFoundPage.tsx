import { Link } from 'react-router-dom';
import { Button } from '../components/ui';
import { Home } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 text-center">
      <div>
        <p className="text-8xl font-display font-800 text-gradient mb-4">404</p>
        <h1 className="text-xl font-semibold text-white mb-2">Page not found</h1>
        <p className="text-slate-400 text-sm mb-6">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/dashboard">
          <Button>
            <Home size={16} /> Go Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
