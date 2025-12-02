import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Music } from 'lucide-react';
import { playlistService } from '../services/api';
import type { Playlist } from '../types';
import { useAuth } from '../context/AuthContext';

export function Library() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      playlistService
        .getPlaylists()
        .then(setPlaylists)
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const handleCreatePlaylist = async () => {
    const name = prompt('Enter playlist name:');
    if (name) {
      const playlist = await playlistService.createPlaylist(name);
      setPlaylists((prev) => [...prev, playlist]);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <p className="text-xl font-semibold text-white mb-2">
          Sign in to see your library
        </p>
        <p className="text-spotify-light-gray mb-4">
          Create playlists and save your favorite songs
        </p>
        <Link
          to="/login"
          className="inline-block bg-white text-black px-8 py-3 rounded-full font-semibold hover:scale-105 transition-transform"
        >
          Log in
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-spotify-green border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Your Library</h1>
        <button
          onClick={handleCreatePlaylist}
          className="flex items-center gap-2 text-spotify-light-gray hover:text-white transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>

      <Link
        to="/liked"
        className="flex items-center gap-4 p-4 bg-white/5 rounded-md hover:bg-white/10 transition-colors mb-4"
      >
        <div className="w-12 h-12 bg-gradient-to-br from-indigo-800 to-spotify-light-gray rounded flex items-center justify-center">
          <Music size={20} className="text-white" />
        </div>
        <div>
          <p className="font-semibold text-white">Liked Songs</p>
          <p className="text-sm text-spotify-light-gray">Playlist</p>
        </div>
      </Link>

      {playlists.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-xl font-semibold text-white mb-2">
            Create your first playlist
          </p>
          <p className="text-spotify-light-gray mb-4">
            It's easy, we'll help you
          </p>
          <button
            onClick={handleCreatePlaylist}
            className="bg-white text-black px-6 py-3 rounded-full font-semibold hover:scale-105 transition-transform"
          >
            Create playlist
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {playlists.map((playlist) => (
            <Link
              key={playlist.id}
              to={`/playlist/${playlist.id}`}
              className="flex items-center gap-4 p-4 bg-white/5 rounded-md hover:bg-white/10 transition-colors"
            >
              <div className="w-12 h-12 bg-spotify-gray rounded flex items-center justify-center">
                <Music size={20} className="text-spotify-light-gray" />
              </div>
              <div>
                <p className="font-semibold text-white">{playlist.name}</p>
                <p className="text-sm text-spotify-light-gray">
                  Playlist • {playlist.tracks.length} songs
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
