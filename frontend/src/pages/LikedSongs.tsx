import { useEffect, useState } from 'react';
import { Play, Heart } from 'lucide-react';
import { likeService } from '../services/api';
import type { Track } from '../types';
import { TrackList } from '../components/TrackList';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

export function LikedSongs() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const { playTrack } = usePlayer();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      likeService
        .getLikedTracks()
        .then(setTracks)
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [isAuthenticated]);

  const handleTrackUpdate = (updatedTrack: Track) => {
    if (!updatedTrack.is_liked) {
      setTracks((prev) => prev.filter((t) => t.id !== updatedTrack.id));
    }
  };

  const handlePlayAll = () => {
    if (tracks.length > 0) {
      playTrack(tracks[0], tracks);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="text-center py-12">
        <p className="text-xl font-semibold text-[var(--text-primary)] mb-2">
          Sign in to see your liked songs
        </p>
        <Link
          to="/login"
          className="inline-block bg-[var(--button-primary-bg)] text-[var(--button-primary-text)] px-8 py-3 rounded-full font-semibold hover:scale-105 transition-transform"
        >
          Log in
        </Link>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-[var(--accent-color)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-end gap-6 mb-8">
        <div className="w-48 h-48 bg-gradient-to-br from-[var(--gradient-liked-start)] to-[var(--gradient-liked-end)] rounded shadow-xl flex items-center justify-center">
          <Heart size={64} className="text-[var(--text-primary)]" fill="currentColor" />
        </div>
        <div>
          <p className="text-sm text-[var(--text-primary)] uppercase">Playlist</p>
          <h1 className="text-5xl font-bold text-[var(--text-primary)] my-4">Liked Songs</h1>
          <p className="text-[var(--text-secondary)] text-sm">{tracks.length} songs</p>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={handlePlayAll}
          disabled={tracks.length === 0}
          className="w-14 h-14 bg-[var(--accent-color)] rounded-full flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Play size={28} className="text-[var(--text-inverse)] ml-1" fill="currentColor" />
        </button>
      </div>

      {tracks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-xl font-semibold text-[var(--text-primary)] mb-2">
            Songs you like will appear here
          </p>
          <p className="text-[var(--text-secondary)]">
            Save songs by tapping the heart icon
          </p>
        </div>
      ) : (
        <TrackList tracks={tracks} onTrackUpdate={handleTrackUpdate} />
      )}
    </div>
  );
}
