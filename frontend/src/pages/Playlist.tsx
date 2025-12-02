import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Play, Pause, Trash2, Edit2, Music } from 'lucide-react';
import { playlistService } from '../services/api';
import type { Playlist as PlaylistType, Track } from '../types';
import { TrackList } from '../components/TrackList';
import { usePlayer } from '../context/PlayerContext';

export function Playlist() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [playlist, setPlaylist] = useState<PlaylistType | null>(null);
  const [loading, setLoading] = useState(true);
  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayer();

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

  const handleTrackUpdate = (updatedTrack: Track) => {
    if (!playlist) return;
    setPlaylist({
      ...playlist,
      tracks: playlist.tracks.map((t) =>
        t.id === updatedTrack.id ? updatedTrack : t
      ),
    });
  };

  const handleTrackRemove = (trackId: number) => {
    if (!playlist) return;
    setPlaylist({
      ...playlist,
      tracks: playlist.tracks.filter((t) => t.id !== trackId),
    });
  };

  const isTrackFromPlaylist = playlist && currentTrack && playlist.tracks.some(t => t.id === currentTrack.id);
  const isPlaylistPlaying = isTrackFromPlaylist && isPlaying;

  const handlePlayPause = () => {
    if (isTrackFromPlaylist) {
      togglePlay();
    } else if (playlist && playlist.tracks.length > 0) {
      playTrack(playlist.tracks[0], playlist.tracks);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-[#1db954] border-t-transparent rounded-full animate-spin"></div>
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
    <div className="pb-8">
      <div className="flex items-end gap-6 mb-6 pt-4">
        <div className="w-[232px] h-[232px] bg-gradient-to-br from-[#535353] to-[#121212] rounded shadow-2xl flex items-center justify-center flex-shrink-0">
          <Music size={80} className="text-[#b3b3b3]" />
        </div>
        <div className="flex flex-col justify-end">
          <p className="text-sm text-white font-medium mb-2">Playlist</p>
          <h1 className="text-6xl font-black text-white mb-6 tracking-tight">{playlist.name}</h1>
          {playlist.description && (
            <p className="text-[#b3b3b3] mb-2">{playlist.description}</p>
          )}
          <p className="text-white text-sm">
            <span className="font-bold">{playlist.tracks.length}</span> songs
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6 mb-6 py-4">
        <button
          onClick={handlePlayPause}
          disabled={playlist.tracks.length === 0}
          className="w-14 h-14 bg-[#1db954] rounded-full flex items-center justify-center hover:scale-105 hover:bg-[#1ed760] transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPlaylistPlaying ? (
            <Pause size={28} className="text-black" fill="black" />
          ) : (
            <Play size={28} className="text-black ml-1" fill="black" />
          )}
        </button>
        <button
          onClick={handleRename}
          className="text-[#b3b3b3] hover:text-white transition-colors hover:scale-105"
          title="Rename playlist"
        >
          <Edit2 size={24} />
        </button>
        <button
          onClick={handleDelete}
          className="text-[#b3b3b3] hover:text-red-500 transition-colors hover:scale-105"
          title="Delete playlist"
        >
          <Trash2 size={24} />
        </button>
      </div>

      {playlist.tracks.length === 0 ? (
        <div className="text-center py-16 bg-[#1a1a1a] rounded-lg">
          <Music size={48} className="mx-auto mb-4 text-[#b3b3b3]" />
          <p className="text-xl font-bold text-white mb-2">
            This playlist is empty
          </p>
          <p className="text-[#b3b3b3]">
            Search for songs to add to this playlist
          </p>
        </div>
      ) : (
        <TrackList
          tracks={playlist.tracks}
          onTrackUpdate={handleTrackUpdate}
          playlistId={playlist.id}
          onTrackRemove={handleTrackRemove}
        />
      )}
    </div>
  );
}
