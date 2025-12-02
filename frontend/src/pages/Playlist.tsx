import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Play, Trash2, Edit2, Music } from 'lucide-react';
import { playlistService } from '../services/api';
import type { Playlist as PlaylistType, Track } from '../types';
import { TrackList } from '../components/TrackList';
import { usePlayer } from '../context/PlayerContext';

export function Playlist() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [playlist, setPlaylist] = useState<PlaylistType | null>(null);
  const [loading, setLoading] = useState(true);
  const { playTrack } = usePlayer();

  useEffect(() => {
    if (id) {
      playlistService
        .getPlaylist(parseInt(id))
        .then(setPlaylist)
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleDelete = async () => {
    if (!playlist) return;
    if (confirm('Are you sure you want to delete this playlist?')) {
      await playlistService.deletePlaylist(playlist.id);
      navigate('/library');
    }
  };

  const handleRename = async () => {
    if (!playlist) return;
    const newName = prompt('Enter new name:', playlist.name);
    if (newName && newName !== playlist.name) {
      const updated = await playlistService.updatePlaylist(playlist.id, newName);
      setPlaylist(updated);
    }
  };

  const handleRemoveTrack = async (trackId: number) => {
    if (!playlist) return;
    const updated = await playlistService.removeTrack(playlist.id, trackId);
    setPlaylist(updated);
  };

  const handleTrackUpdate = (updatedTrack: Track) => {
    if (!playlist) return;
    setPlaylist({
      ...playlist,
      tracks: playlist.tracks.map((t) =>
        t.id === updatedTrack.id ? updatedTrack : t
      ),
    });
  };

  const handlePlayAll = () => {
    if (playlist && playlist.tracks.length > 0) {
      playTrack(playlist.tracks[0], playlist.tracks);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-spotify-green border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!playlist) {
    return (
      <div className="text-center py-12">
        <p className="text-xl font-semibold text-white">Playlist not found</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-end gap-6 mb-8">
        <div className="w-48 h-48 bg-gradient-to-br from-spotify-gray to-black rounded shadow-xl flex items-center justify-center">
          <Music size={64} className="text-spotify-light-gray" />
        </div>
        <div>
          <p className="text-sm text-white uppercase">Playlist</p>
          <h1 className="text-5xl font-bold text-white my-4">{playlist.name}</h1>
          {playlist.description && (
            <p className="text-spotify-light-gray mb-2">{playlist.description}</p>
          )}
          <p className="text-spotify-light-gray text-sm">
            {playlist.tracks.length} songs
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={handlePlayAll}
          disabled={playlist.tracks.length === 0}
          className="w-14 h-14 bg-spotify-green rounded-full flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Play size={28} className="text-black ml-1" fill="black" />
        </button>
        <button
          onClick={handleRename}
          className="text-spotify-light-gray hover:text-white transition-colors"
        >
          <Edit2 size={24} />
        </button>
        <button
          onClick={handleDelete}
          className="text-spotify-light-gray hover:text-red-500 transition-colors"
        >
          <Trash2 size={24} />
        </button>
      </div>

      {playlist.tracks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-xl font-semibold text-white mb-2">
            This playlist is empty
          </p>
          <p className="text-spotify-light-gray">
            Search for songs to add to this playlist
          </p>
        </div>
      ) : (
        <TrackList
          tracks={playlist.tracks}
          onTrackUpdate={handleTrackUpdate}
        />
      )}
    </div>
  );
}
