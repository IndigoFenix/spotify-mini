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
    <header className="flex items-center justify-between py-4 px-6 bg-transparent sticky top-0 z-10">
      <div className="flex items-center gap-2">
        <button
          onClick={() => navigate(-1)}
          className="w-8 h-8 bg-black/70 rounded-full flex items-center justify-center hover:bg-black/90 transition-colors"
        >
          <ChevronLeft size={22} className="text-white" />
        </button>
        <button
          onClick={() => navigate(1)}
          className="w-8 h-8 bg-black/70 rounded-full flex items-center justify-center hover:bg-black/90 transition-colors"
        >
          <ChevronRight size={22} className="text-white" />
        </button>
      </div>

      <div className="flex items-center gap-2">
        {isAuthenticated ? (
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-2 bg-black rounded-full p-0.5 pr-2 hover:bg-[#282828] transition-colors"
            >
              <div className="w-7 h-7 bg-[#535353] rounded-full flex items-center justify-center">
                <User size={16} className="text-white" />
              </div>
              <span className="text-white text-sm font-bold">{user?.username}</span>
            </button>
            {showDropdown && (
              <div className="absolute right-0 top-10 bg-[#282828] rounded shadow-xl py-1 min-w-[196px]">
                <button
                  onClick={() => {
                    logout();
                    setShowDropdown(false);
                  }}
                  className="w-full px-3 py-3 text-left text-sm text-[#b3b3b3] hover:text-white hover:bg-[#3e3e3e] transition-colors"
                >
                  Log out
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/signup"
              className="text-[#b3b3b3] hover:text-white hover:scale-105 font-bold px-4 py-2 transition-all"
            >
              Sign up
            </Link>
            <Link
              to="/login"
              className="bg-white text-black px-8 py-3 rounded-full font-bold hover:scale-105 hover:bg-white transition-all"
            >
              Log in
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
