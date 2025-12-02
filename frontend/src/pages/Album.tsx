import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Heart } from 'lucide-react';
import { albumService } from '../services/api';
import type { Album as AlbumType, Track } from '../types';
import { TrackList } from '../components/TrackList';
import { usePlayer } from '../context/PlayerContext';

export function Album() {
  const { id } = useParams<{ id: string }>();
  const [album, setAlbum] = useState<AlbumType | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const { playTrack } = usePlayer();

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

  const handlePlayAll = () => {
    if (tracks.length > 0) {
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
        <div className="w-8 h-8 border-4 border-spotify-green border-t-transparent rounded-full animate-spin"></div>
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
    <div>
      <div className="flex items-end gap-6 mb-8">
        <div className="w-48 h-48 bg-spotify-gray rounded shadow-xl flex items-center justify-center">
          <span className="text-7xl">💿</span>
        </div>
        <div>
          <p className="text-sm text-white uppercase">Album</p>
          <h1 className="text-5xl font-bold text-white my-4">{album.title}</h1>
          <div className="flex items-center gap-2 text-sm">
            <Link
              to={`/artist/${album.artist_id}`}
              className="font-semibold text-white hover:underline"
            >
              {album.artist?.name}
            </Link>
            <span className="text-spotify-light-gray">•</span>
            <span className="text-spotify-light-gray">{album.release_year}</span>
            <span className="text-spotify-light-gray">•</span>
            <span className="text-spotify-light-gray">{tracks.length} songs, {getTotalDuration()}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={handlePlayAll}
          disabled={tracks.length === 0}
          className="w-14 h-14 bg-spotify-green rounded-full flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Play size={28} className="text-black ml-1" fill="black" />
        </button>
        <button className="text-spotify-light-gray hover:text-white transition-colors">
          <Heart size={32} />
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
