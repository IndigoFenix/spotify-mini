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
    <aside className="w-64 bg-black flex flex-col h-full">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-white mb-6">Spotify Clone</h1>
        <nav className="space-y-4">
          <Link
            to="/"
            className={`flex items-center gap-4 text-sm font-semibold transition-colors ${
              isActive('/') ? 'text-white' : 'text-spotify-light-gray hover:text-white'
            }`}
          >
            <Home size={24} />
            Home
          </Link>
          <Link
            to="/search"
            className={`flex items-center gap-4 text-sm font-semibold transition-colors ${
              isActive('/search') ? 'text-white' : 'text-spotify-light-gray hover:text-white'
            }`}
          >
            <Search size={24} />
            Search
          </Link>
          <Link
            to="/library"
            className={`flex items-center gap-4 text-sm font-semibold transition-colors ${
              isActive('/library') ? 'text-white' : 'text-spotify-light-gray hover:text-white'
            }`}
          >
            <Library size={24} />
            Your Library
          </Link>
        </nav>
      </div>

      <div className="mt-6 px-6">
        {isAuthenticated && (
          <>
            <button
              onClick={handleCreatePlaylist}
              className="flex items-center gap-4 text-sm font-semibold text-spotify-light-gray hover:text-white transition-colors mb-4"
            >
              <div className="w-6 h-6 bg-spotify-light-gray rounded-sm flex items-center justify-center">
                <Plus size={16} className="text-black" />
              </div>
              Create Playlist
            </button>
            <Link
              to="/liked"
              className={`flex items-center gap-4 text-sm font-semibold transition-colors ${
                isActive('/liked') ? 'text-white' : 'text-spotify-light-gray hover:text-white'
              }`}
            >
              <div className="w-6 h-6 bg-gradient-to-br from-indigo-800 to-spotify-light-gray rounded-sm flex items-center justify-center">
                <Heart size={12} className="text-white" fill="white" />
              </div>
              Liked Songs
            </Link>
          </>
        )}
      </div>

      <hr className="border-gray-800 mx-6 my-4" />

      <div className="flex-1 overflow-y-auto px-6 no-scrollbar">
        {isAuthenticated && playlists.map((playlist) => (
          <Link
            key={playlist.id}
            to={`/playlist/${playlist.id}`}
            className={`block text-sm py-2 transition-colors ${
              location.pathname === `/playlist/${playlist.id}`
                ? 'text-white'
                : 'text-spotify-light-gray hover:text-white'
            }`}
          >
            {playlist.name}
          </Link>
        ))}
      </div>
    </aside>
  );
}
