import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import { trackService, artistService, albumService } from '../services/api';
import type { Track, Artist, Album } from '../types';
import { usePlayer } from '../context/PlayerContext';

const API_BASE = import.meta.env.VITE_API_URL || '';

export function Home() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const { playTrack } = usePlayer();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tracksData, artistsData, albumsData] = await Promise.all([
          trackService.getTracks(0, 10),
          artistService.getArtists(0, 5),
          albumService.getAlbums(0, 6),
        ]);
        setTracks(tracksData);
        setArtists(artistsData);
        setAlbums(albumsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-[var(--accent-color)] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="pb-8">
      <h1 className="page-title text-3xl font-bold text-[var(--text-primary)] mb-6">{getGreeting()}</h1>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 mb-10">
        {albums.slice(0, 6).map((album) => (
          <Link
            key={album.id}
            to={`/album/${album.id}`}
            className="album-card-compact flex items-center bg-[var(--bg-elevated)] hover:bg-[var(--bg-highlight)] rounded overflow-hidden transition-all group relative"
          >
            <div className="w-20 h-20 bg-[var(--bg-elevated)] flex-shrink-0 shadow-lg">
              {album.cover_url ? (
                <img 
                  src={`${API_BASE}${album.cover_url}`} 
                  alt={album.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <span className="text-4xl">💿</span>
                </div>
              )}
            </div>
            <span className="px-4 font-bold text-[var(--text-primary)] text-sm truncate flex-1">
              {album.title}
            </span>
            <div className="absolute right-4 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
              <button className="play-btn w-12 h-12 p-0 bg-[var(--accent-color)] rounded-full flex items-center justify-center shadow-xl hover:scale-105 hover:bg-[var(--accent-color-hover)] transition-all">
                <Play size={22} className="text-[var(--text-inverse)] ml-1" fill="currentColor" />
              </button>
            </div>
          </Link>
        ))}
      </div>

      <section className="mb-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="section-title text-2xl font-bold text-[var(--text-primary)] hover:underline cursor-pointer">Popular Artists</h2>
          <Link to="/artists" className="section-link text-sm text-[var(--text-secondary)] hover:underline font-bold uppercase tracking-wider">
            Show all
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {artists.map((artist) => (
            <Link
              key={artist.id}
              to={`/artist/${artist.id}`}
              className="artist-card bg-[var(--bg-secondary)] hover:bg-[var(--bg-elevated)] p-4 rounded-lg transition-all duration-300 group"
            >
              <div className="relative mb-4">
                <div className="w-full aspect-square bg-[var(--bg-elevated)] rounded-full overflow-hidden shadow-xl">
                  {artist.image_url ? (
                    <img 
                      src={`${API_BASE}${artist.image_url}`} 
                      alt={artist.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-5xl">🎤</span>
                    </div>
                  )}
                </div>
                <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                  <button className="play-btn w-12 h-12 p-0 bg-[var(--accent-color)] rounded-full flex items-center justify-center shadow-xl hover:scale-105 hover:bg-[var(--accent-color-hover)] transition-all">
                    <Play size={22} className="text-[var(--text-inverse)] ml-1" fill="currentColor" />
                  </button>
                </div>
              </div>
              <p className="font-bold text-[var(--text-primary)] truncate mb-1">{artist.name}</p>
              <p className="text-sm text-[var(--text-secondary)]">Artist</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mb-10">
        <div className="flex items-center justify-between mb-5">
          <h2 className="section-title text-2xl font-bold text-[var(--text-primary)] hover:underline cursor-pointer">Popular Tracks</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {tracks.slice(0, 5).map((track) => (
            <div
              key={track.id}
              onClick={() => playTrack(track, tracks)}
              className="track-card bg-[var(--bg-secondary)] hover:bg-[var(--bg-elevated)] p-4 rounded-lg transition-all duration-300 cursor-pointer group"
            >
              <div className="relative mb-4">
                <div className="w-full aspect-square bg-[var(--bg-elevated)] rounded-md overflow-hidden shadow-lg">
                  {track.album?.cover_url ? (
                    <img 
                      src={`${API_BASE}${track.album.cover_url}`} 
                      alt={track.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-5xl">🎵</span>
                    </div>
                  )}
                </div>
                <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all duration-300">
                  <button className="play-btn w-12 h-12 p-0 bg-[var(--accent-color)] rounded-full flex items-center justify-center shadow-xl hover:scale-105 hover:bg-[var(--accent-color-hover)] transition-all">
                    <Play size={22} className="text-[var(--text-inverse)] ml-1" fill="currentColor" />
                  </button>
                </div>
              </div>
              <p className="font-bold text-[var(--text-primary)] truncate mb-1">{track.title}</p>
              <p className="text-sm text-[var(--text-secondary)] truncate">{track.artist?.name}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-5">
          <h2 className="section-title text-2xl font-bold text-[var(--text-primary)] hover:underline cursor-pointer">Albums</h2>
          <Link to="/albums" className="section-link text-sm text-[var(--text-secondary)] hover:underline font-bold uppercase tracking-wider">
            Show all
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {albums.slice(0, 5).map((album) => (
            <Link
              key={album.id}
              to={`/album/${album.id}`}
              className="album-card bg-[var(--bg-secondary)] hover:bg-[var(--bg-elevated)] p-4 rounded-lg transition-all duration-300 group"
            >
              <div className="relative mb-4">
                <div className="w-full aspect-square bg-[var(--bg-elevated)] rounded-md overflow-hidden shadow-lg">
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
                  <button className="play-btn w-12 h-12 p-0 bg-[var(--accent-color)] rounded-full flex items-center justify-center shadow-xl hover:scale-105 hover:bg-[var(--accent-color-hover)] transition-all">
                    <Play size={22} className="text-[var(--text-inverse)] ml-1" fill="currentColor" />
                  </button>
                </div>
              </div>
              <p className="font-bold text-[var(--text-primary)] truncate mb-1">{album.title}</p>
              <p className="text-sm text-[var(--text-secondary)] truncate">
                {album.release_year} • {album.artist?.name}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
