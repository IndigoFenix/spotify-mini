import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Pause } from 'lucide-react';
import { albumService } from '../services/api';
import type { Album as AlbumType, Track } from '../types';
import { TrackList } from '../components/TrackList';
import { usePlayer } from '../context/PlayerContext';

const API_BASE = import.meta.env.VITE_API_URL || '';

export function Album() {
  const { id } = useParams<{ id: string }>();
  const [album, setAlbum] = useState<AlbumType | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayer();

  useEffect(() => {
    if (id) {
      const fetchData = async () => {
        try {
          const [albumData, tracksData] = await Promise.all([
            albumService.getAlbum(parseInt(id)),
            albumService.getAlbumTracks(parseInt(id)),
          ]);
          setAlbum(albumData);
          setTracks(tracksData);
        } catch (error) {
          console.error('Error fetching album:', error);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [id]);

  const handleTrackUpdate = (updatedTrack: Track) => {
    setTracks((prev) =>
      prev.map((t) => (t.id === updatedTrack.id ? updatedTrack : t))
    );
  };

  const isTrackFromAlbum = currentTrack && tracks.some(t => t.id === currentTrack.id);
  const isAlbumPlaying = isTrackFromAlbum && isPlaying;

  const handlePlayPause = () => {
    if (isTrackFromAlbum) {
      togglePlay();
    } else if (tracks.length > 0) {
      playTrack(tracks[0], tracks);
    }
  };

  const getTotalDuration = () => {
    const totalSeconds = tracks.reduce((sum, track) => sum + track.duration_seconds, 0);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins} min ${secs} sec`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-[#1db954] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!album) {
    return (
      <div className="text-center py-12">
        <p className="text-xl font-semibold text-white">Album not found</p>
      </div>
    );
  }

  return (
    <div className="pb-8">
      <div className="flex items-end gap-6 mb-8 pt-4">
        <div className="w-[232px] h-[232px] bg-[#333] rounded shadow-2xl flex-shrink-0 overflow-hidden">
          {album.cover_url ? (
            <img 
              src={`${API_BASE}${album.cover_url}`} 
              alt={album.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-8xl">💿</span>
            </div>
          )}
        </div>
        <div className="flex flex-col justify-end">
          <p className="text-sm text-white font-medium mb-2">Album</p>
          <h1 className="text-6xl font-black text-white mb-6 tracking-tight">{album.title}</h1>
          <div className="flex items-center gap-1 text-sm">
            <Link
              to={`/artist/${album.artist_id}`}
              className="font-bold text-white hover:underline"
            >
              {album.artist?.name}
            </Link>
            <span className="text-white mx-1">•</span>
            <span className="text-white">{album.release_year}</span>
            <span className="text-white mx-1">•</span>
            <span className="text-[#b3b3b3]">{tracks.length} songs, {getTotalDuration()}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6 mb-6 py-4">
        <button
          onClick={handlePlayPause}
          disabled={tracks.length === 0}
          className="w-14 h-14 bg-[#1db954] rounded-full flex items-center justify-center hover:scale-105 hover:bg-[#1ed760] transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isAlbumPlaying ? (
            <Pause size={28} className="text-black" fill="black" />
          ) : (
            <Play size={28} className="text-black ml-1" fill="black" />
          )}
        </button>
      </div>

      <TrackList
        tracks={tracks}
        showAlbum={false}
        showIndex={true}
        onTrackUpdate={handleTrackUpdate}
      />
    </div>
  );
}
