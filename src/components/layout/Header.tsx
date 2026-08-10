import React, { useState } from 'react';
import { LogOut, User, LayoutDashboard, Menu, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';

interface HeaderProps {
  currentPage: 'landing' | 'dashboard' | 'profile';
  onNavigate: (page: 'landing' | 'dashboard' | 'profile') => void;
}

const Mark: React.FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 28 28" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="28" height="28" rx="7" className="fill-ink" />
    <path d="M7 18V10l4.5 3.5L16 10l5 3.5" stroke="#E8A33D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Header: React.FC<HeaderProps> = ({ currentPage, onNavigate }) => {
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      onNavigate('landing');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const navItem = (page: 'dashboard' | 'profile', label: string, Icon: typeof LayoutDashboard) => (
    <button
      onClick={() => {
        onNavigate(page);
        setMobileOpen(false);
      }}
      className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
        currentPage === page
          ? 'bg-signal/15 text-signal-dark'
          : 'text-ink-muted hover:text-ink hover:bg-ink/[0.04]'
      }`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur border-b border-ink/[0.08]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div
            className="flex items-center gap-2.5 cursor-pointer select-none"
            onClick={() => onNavigate(user ? 'dashboard' : 'landing')}
          >
            <Mark className="h-8 w-8" />
            <span className="text-lg font-display font-semibold text-ink tracking-tight">
              SkillSyncer
            </span>
          </div>

          {user && (
            <nav className="hidden md:flex items-center gap-2">
              {navItem('dashboard', 'Dashboard', LayoutDashboard)}
              {navItem('profile', 'Profile', User)}
              <div className="w-px h-6 bg-ink/10 mx-1" />
              <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-ink-muted hover:text-gap-dark">
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </nav>
          )}

          {user && (
            <button
              className="md:hidden p-2 text-ink"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          )}
        </div>

        {user && mobileOpen && (
          <nav className="md:hidden flex flex-col gap-1 pb-4">
            {navItem('dashboard', 'Dashboard', LayoutDashboard)}
            {navItem('profile', 'Profile', User)}
            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-md text-gap-dark hover:bg-gap-light text-left"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </nav>
        )}
      </div>
    </header>
  );
};
