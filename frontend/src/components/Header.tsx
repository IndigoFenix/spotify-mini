import { ChevronLeft, ChevronRight, User, Sun, Moon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export function Header() {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <header className="main-header flex items-center justify-between py-4 px-6 bg-transparent sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <button
          onClick={() => navigate(-1)}
          className="header-nav-btn w-8 h-8 p-0 bg-[var(--bg-elevated)] rounded-full flex items-center justify-center hover:bg-[var(--bg-highlight)] transition-colors"
        >
          <ChevronLeft size={22} className="text-[var(--text-primary)]" />
        </button>
        <button
          onClick={() => navigate(1)}
          className="header-nav-btn w-8 h-8 p-0 bg-[var(--bg-elevated)] rounded-full flex items-center justify-center hover:bg-[var(--bg-highlight)] transition-colors"
        >
          <ChevronRight size={22} className="text-[var(--text-primary)]" />
        </button>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className="header-action-btn w-10 h-10 p-0 bg-[var(--bg-elevated)] rounded-full flex items-center justify-center hover:bg-[var(--bg-highlight)] transition-colors"
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? (
            <Sun size={20} className="text-[var(--text-primary)]" />
          ) : (
            <Moon size={20} className="text-[var(--text-primary)]" />
          )}
        </button>

        {isAuthenticated ? (
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="user-menu-btn flex items-center gap-2 bg-[var(--bg-elevated)] rounded-full p-1 pr-3 hover:bg-[var(--bg-highlight)] transition-colors"
            >
              <div className="w-7 h-7 bg-[var(--avatar-bg)] rounded-full flex items-center justify-center">
                <User size={16} className="text-[var(--text-inverse)]" />
              </div>
              <span className="text-[var(--text-primary)] text-sm font-bold">{user?.username}</span>
            </button>
            {showDropdown && (
              <div className="user-dropdown absolute right-0 top-12 bg-[var(--bg-elevated)] rounded-lg shadow-xl py-2 min-w-[196px]">
                <button
                  onClick={() => {
                    logout();
                    setShowDropdown(false);
                  }}
                  className="user-dropdown-item w-full px-4 py-3 text-left text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-highlight)] transition-colors"
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              to="/signup"
              className="header-action-btn text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:scale-105 font-bold px-5 py-2.5 transition-all"
            >
              Sign up
            </Link>
            <Link
              to="/login"
              className="header-action-btn bg-[var(--button-primary-bg)] text-[var(--button-primary-text)] px-8 py-3 rounded-full font-bold hover:scale-105 hover:opacity-90 transition-all"
            >
              Log in
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
