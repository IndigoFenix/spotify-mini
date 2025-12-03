import { Link, useLocation } from 'react-router-dom';
import { Home, Search, Library, Plus, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { playlistService } from '../services/api';
import { useState, useEffect } from 'react';
import type { Playlist } from '../types';

export function Sidebar() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);

  useEffect(() => {
    if (isAuthenticated) {
      playlistService.getPlaylists().then(setPlaylists).catch(console.error);
    }
  }, [isAuthenticated]);

  const handleCreatePlaylist = async () => {
    if (!isAuthenticated) return;
    const name = prompt('Enter playlist name:');
    if (name) {
      const playlist = await playlistService.createPlaylist(name);
      setPlaylists((prev) => [...prev, playlist]);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <aside className="w-[280px] flex flex-col gap-2 p-2 flex-shrink-0">
      <div className="sidebar-section bg-[var(--bg-secondary)] rounded-lg p-6">
        <h1 className="sidebar-title text-2xl font-bold text-[var(--text-primary)] mb-8 px-3">Spotify Mini</h1>
        <nav className="space-y-2">
          <Link
            to="/"
            className={`nav-item nav-link flex items-center gap-5 px-4 py-3.5 rounded-lg text-base font-bold transition-colors ${
              isActive('/') ? 'text-[var(--text-primary)] bg-[var(--bg-highlight)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Home size={26} strokeWidth={isActive('/') ? 2.5 : 2} />
            Home
          </Link>
          <Link
            to="/search"
            className={`nav-item nav-link flex items-center gap-5 px-4 py-3.5 rounded-lg text-base font-bold transition-colors ${
              isActive('/search') ? 'text-[var(--text-primary)] bg-[var(--bg-highlight)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Search size={26} strokeWidth={isActive('/search') ? 2.5 : 2} />
            Search
          </Link>
        </nav>
      </div>

      <div className="sidebar-section bg-[var(--bg-secondary)] rounded-lg flex-1 flex flex-col overflow-hidden">
        <div className="p-5 pb-3">
          <Link
            to="/library"
            className={`nav-item nav-link flex items-center gap-4 px-3 py-3 rounded-lg text-base font-bold transition-colors ${
              isActive('/library') ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Library size={26} strokeWidth={isActive('/library') ? 2.5 : 2} />
            Your Library
          </Link>
        </div>

        {isAuthenticated && (
          <div className="px-5 space-y-3 mb-4">
            <button
              onClick={handleCreatePlaylist}
              className="create-playlist-btn flex items-center gap-4 px-3 py-3 w-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors rounded-lg group"
            >
              <div className="w-8 h-8 bg-[var(--text-secondary)] group-hover:bg-[var(--text-primary)] rounded flex items-center justify-center transition-colors">
                <Plus size={18} className="text-[var(--bg-primary)]" />
              </div>
              <span className="font-semibold">Create Playlist</span>
            </button>
            <Link
              to="/liked"
              className={`liked-songs-link flex items-center gap-4 px-3 py-3 rounded-lg transition-colors ${
                isActive('/liked') ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <div className="w-8 h-8 bg-gradient-to-br from-[var(--gradient-liked-start)] to-[var(--gradient-liked-end)] rounded flex items-center justify-center">
                <Heart size={14} className="text-[var(--text-primary)]" fill="currentColor" />
              </div>
              <span className="font-semibold">Liked Songs</span>
            </Link>
          </div>
        )}

        <hr className="border-[var(--border-color)] mx-6" />

        <div className="flex-1 overflow-y-auto p-5 pt-3 no-scrollbar">
          {isAuthenticated && playlists.map((playlist) => (
            <Link
              key={playlist.id}
              to={`/playlist/${playlist.id}`}
              className={`library-item block px-3 py-3.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === `/playlist/${playlist.id}`
                  ? 'text-[var(--text-primary)] bg-[var(--bg-highlight)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-highlight)]'
              }`}
            >
              {playlist.name}
            </Link>
          ))}
          {!isAuthenticated && (
            <div className="px-3 py-4">
              <p className="text-[var(--text-secondary)] text-sm">
                <Link to="/login" className="text-[var(--text-primary)] hover:underline font-semibold">Log in</Link> to create playlists and see your library.
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
