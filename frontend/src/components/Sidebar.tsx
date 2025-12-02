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
      <div className="bg-[#121212] rounded-lg p-5">
        <h1 className="text-2xl font-bold text-white mb-8 px-2">Spotify Clone</h1>
        <nav className="space-y-2">
          <Link
            to="/"
            className={`flex items-center gap-5 px-3 py-3 rounded-md text-base font-bold transition-colors ${
              isActive('/') ? 'text-white bg-[#1a1a1a]' : 'text-[#b3b3b3] hover:text-white'
            }`}
          >
            <Home size={26} strokeWidth={isActive('/') ? 2.5 : 2} />
            Home
          </Link>
          <Link
            to="/search"
            className={`flex items-center gap-5 px-3 py-3 rounded-md text-base font-bold transition-colors ${
              isActive('/search') ? 'text-white bg-[#1a1a1a]' : 'text-[#b3b3b3] hover:text-white'
            }`}
          >
            <Search size={26} strokeWidth={isActive('/search') ? 2.5 : 2} />
            Search
          </Link>
        </nav>
      </div>

      <div className="bg-[#121212] rounded-lg flex-1 flex flex-col overflow-hidden">
        <div className="p-4 pb-2">
          <Link
            to="/library"
            className={`flex items-center gap-4 px-2 py-2 rounded-md text-base font-bold transition-colors ${
              isActive('/library') ? 'text-white' : 'text-[#b3b3b3] hover:text-white'
            }`}
          >
            <Library size={26} strokeWidth={isActive('/library') ? 2.5 : 2} />
            Your Library
          </Link>
        </div>

        {isAuthenticated && (
          <div className="px-4 space-y-3 mb-4">
            <button
              onClick={handleCreatePlaylist}
              className="flex items-center gap-4 px-2 py-2 w-full text-[#b3b3b3] hover:text-white transition-colors rounded-md group"
            >
              <div className="w-8 h-8 bg-[#b3b3b3] group-hover:bg-white rounded flex items-center justify-center transition-colors">
                <Plus size={18} className="text-[#121212]" />
              </div>
              <span className="font-semibold">Create Playlist</span>
            </button>
            <Link
              to="/liked"
              className={`flex items-center gap-4 px-2 py-2 rounded-md transition-colors ${
                isActive('/liked') ? 'text-white' : 'text-[#b3b3b3] hover:text-white'
              }`}
            >
              <div className="w-8 h-8 bg-gradient-to-br from-[#450af5] to-[#c4efd9] rounded flex items-center justify-center">
                <Heart size={14} className="text-white" fill="white" />
              </div>
              <span className="font-semibold">Liked Songs</span>
            </Link>
          </div>
        )}

        <hr className="border-[#282828] mx-6" />

        <div className="flex-1 overflow-y-auto p-4 pt-2 no-scrollbar">
          {isAuthenticated && playlists.map((playlist) => (
            <Link
              key={playlist.id}
              to={`/playlist/${playlist.id}`}
              className={`block px-2 py-3 rounded-md text-sm font-medium transition-colors ${
                location.pathname === `/playlist/${playlist.id}`
                  ? 'text-white bg-[#1a1a1a]'
                  : 'text-[#b3b3b3] hover:text-white hover:bg-[#1a1a1a]'
              }`}
            >
              {playlist.name}
            </Link>
          ))}
          {!isAuthenticated && (
            <div className="px-2 py-4">
              <p className="text-[#b3b3b3] text-sm">
                <Link to="/login" className="text-white hover:underline font-semibold">Log in</Link> to create playlists and see your library.
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
