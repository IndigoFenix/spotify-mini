import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Pause } from 'lucide-react';
import { artistService } from '../services/api';
import type { Artist as ArtistType, Track, Album } from '../types';
import { TrackList } from '../components/TrackList';
import { usePlayer } from '../context/PlayerContext';

const API_BASE = import.meta.env.VITE_API_URL || '';

export function Artist() {
  const { id } = useParams<{ id: string }>();
  const [artist, setArtist] = useState<ArtistType | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const { playTrack, currentTrack, isPlaying, togglePlay } = usePlayer();

  useEffect(() => {
    if (id) {
      const fetchData = async () => {
        try {
          const [artistData, tracksData, albumsData] = await Promise.all([
            artistService.getArtist(parseInt(id)),
            artistService.getArtistTracks(parseInt(id)),
            artistService.getArtistAlbums(parseInt(id)),
          ]);
          setArtist(artistData);
          setTracks(tracksData);
          setAlbums(albumsData);
        } catch (error) {
          console.error('Error fetching artist:', error);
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

  const isTrackFromArtist = currentTrack && tracks.some(t => t.id === currentTrack.id);
  const isArtistPlaying = isTrackFromArtist && isPlaying;

  const handlePlayPause = () => {
    if (isTrackFromArtist) {
      togglePlay();
    } else if (tracks.length > 0) {
      playTrack(tracks[0], tracks);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-[var(--accent-color)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!artist) {
    return (
      <div className="text-center py-12">
        <p className="text-xl font-semibold text-[var(--text-primary)]">Artist not found</p>
      </div>
    );
  }

  return (
    <div className="pb-8">
      <div className="flex items-end gap-6 mb-6 pt-12">
        <div className="w-[232px] h-[232px] bg-[var(--bg-tertiary)] rounded-full shadow-2xl flex-shrink-0 overflow-hidden">
          {artist.image_url ? (
            <img 
              src={`${API_BASE}${artist.image_url}`} 
              alt={artist.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-8xl">🎤</span>
            </div>
          )}
        </div>
        <div className="flex flex-col justify-end pb-2">
          <p className="text-sm text-[var(--text-primary)] font-medium mb-2">Artist</p>
          <h1 className="text-7xl font-black text-[var(--text-primary)] mb-6 tracking-tight">{artist.name}</h1>
          <p className="text-[var(--text-primary)] text-sm">
            {artist.monthly_listeners?.toLocaleString()} monthly listeners
          </p>
        </div>
      </div>

      <div className="flex items-center gap-6 mb-6 py-4">
        <button
          onClick={handlePlayPause}
          disabled={tracks.length === 0}
          className="w-14 h-14 bg-[var(--accent-color)] rounded-full flex items-center justify-center hover:scale-105 hover:bg-[var(--accent-color-hover)] transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isArtistPlaying ? (
            <Pause size={28} className="text-[var(--text-inverse)]" fill="currentColor" />
          ) : (
            <Play size={28} className="text-[var(--text-inverse)] ml-1" fill="currentColor" />
          )}
        </button>
      </div>

      {artist.bio && (
        <div className="mb-8 max-w-2xl">
          <p className="text-[var(--text-secondary)] leading-relaxed">{artist.bio}</p>
        </div>
      )}

      <section className="mb-10">
        <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-4">Popular</h2>
        <TrackList
          tracks={tracks.slice(0, 5)}
          showAlbum={true}
          showIndex={true}
          onTrackUpdate={handleTrackUpdate}
        />
      </section>

      {albums.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-5">Discography</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {albums.map((album) => (
              <Link
                key={album.id}
                to={`/album/${album.id}`}
                className="bg-[var(--bg-secondary)] hover:bg-[var(--bg-elevated)] p-4 rounded-lg transition-all duration-300 group"
              >
                <div className="relative mb-4">
                  <div className="w-full aspect-square bg-[var(--bg-tertiary)] rounded-md overflow-hidden shadow-lg">
                    {album.cover_url ? (
                      <img 
                        src={`${API_BASE}${album.cover_url}`} 
                        alt={album.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-5xl">💿</span>
                      </div>
                    )}
                  </div>
                  <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                    <button className="w-12 h-12 bg-[var(--accent-color)] rounded-full flex items-center justify-center shadow-xl hover:scale-105 hover:bg-[var(--accent-color-hover)] transition-all">
                      <Play size={22} className="text-[var(--text-inverse)] ml-1" fill="currentColor" />
                    </button>
                  </div>
                </div>
                <p className="font-bold text-[var(--text-primary)] truncate mb-1">{album.title}</p>
                <p className="text-sm text-[var(--text-secondary)]">{album.release_year}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
