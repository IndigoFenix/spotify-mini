import { ChevronLeft, ChevronRight, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export function Header() {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <header className="flex items-center justify-between py-4 px-8 bg-transparent sticky top-0 z-10">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="w-8 h-8 bg-black/70 rounded-full flex items-center justify-center hover:bg-black/90 transition-colors"
        >
          <ChevronLeft size={20} className="text-white" />
        </button>
        <button
          onClick={() => navigate(1)}
          className="w-8 h-8 bg-black/70 rounded-full flex items-center justify-center hover:bg-black/90 transition-colors"
        >
          <ChevronRight size={20} className="text-white" />
        </button>
      </div>

      <div className="flex items-center gap-4">
        {isAuthenticated ? (
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2 bg-black/70 rounded-full p-1 pr-3 hover:bg-black/90 transition-colors"
            >
              <div className="w-7 h-7 bg-spotify-gray rounded-full flex items-center justify-center">
                <User size={16} className="text-white" />
              </div>
              <span className="text-white text-sm font-semibold">{user?.username}</span>
            </button>
            {showDropdown && (
              <div className="absolute right-0 top-10 bg-spotify-gray rounded-md shadow-xl py-2 min-w-[150px]">
                <button
                  onClick={() => {
                    logout();
                    setShowDropdown(false);
                  }}
                  className="w-full px-4 py-2 text-left text-white hover:bg-white/10"
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-4">
            <Link
              to="/signup"
              className="text-spotify-light-gray hover:text-white font-semibold"
            >
              Sign up
            </Link>
            <Link
              to="/login"
              className="bg-white text-black px-8 py-3 rounded-full font-semibold hover:scale-105 transition-transform"
            >
              Log in
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
