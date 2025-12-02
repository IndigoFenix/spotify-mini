import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import { trackService, artistService, albumService } from '../services/api';
import type { Track, Artist, Album } from '../types';
import { usePlayer } from '../context/PlayerContext';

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
        <div className="w-8 h-8 border-4 border-spotify-green border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-white mb-6">{getGreeting()}</h1>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {albums.slice(0, 6).map((album) => (
          <Link
            key={album.id}
            to={`/album/${album.id}`}
            className="flex items-center bg-white/10 rounded-md overflow-hidden hover:bg-white/20 transition-colors group"
          >
            <div className="w-20 h-20 bg-spotify-dark flex items-center justify-center flex-shrink-0">
              <span className="text-3xl">💿</span>
            </div>
            <span className="px-4 font-semibold text-white truncate flex-1">
              {album.title}
            </span>
            <button className="w-12 h-12 bg-spotify-green rounded-full items-center justify-center mr-4 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hidden group-hover:flex">
              <Play size={20} className="text-black ml-1" fill="black" />
            </button>
          </Link>
        ))}
      </div>

      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Popular Artists</h2>
          <Link to="/artists" className="text-sm text-spotify-light-gray hover:text-white font-semibold">
            Show all
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {artists.map((artist) => (
            <Link
              key={artist.id}
              to={`/artist/${artist.id}`}
              className="bg-spotify-dark p-4 rounded-lg hover:bg-spotify-gray transition-colors group"
            >
              <div className="w-full aspect-square bg-spotify-gray rounded-full mb-4 flex items-center justify-center relative overflow-hidden">
                <span className="text-5xl">🎤</span>
                <button className="absolute bottom-2 right-2 w-12 h-12 bg-spotify-green rounded-full items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 shadow-lg hidden group-hover:flex">
                  <Play size={20} className="text-black ml-1" fill="black" />
                </button>
              </div>
              <p className="font-semibold text-white truncate">{artist.name}</p>
              <p className="text-sm text-spotify-light-gray">Artist</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Popular Tracks</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {tracks.slice(0, 5).map((track) => (
            <div
              key={track.id}
              onClick={() => playTrack(track, tracks)}
              className="bg-spotify-dark p-4 rounded-lg hover:bg-spotify-gray transition-colors cursor-pointer group"
            >
              <div className="w-full aspect-square bg-spotify-gray rounded-md mb-4 flex items-center justify-center relative">
                <span className="text-5xl">🎵</span>
                <button className="absolute bottom-2 right-2 w-12 h-12 bg-spotify-green rounded-full items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 shadow-lg hidden group-hover:flex">
                  <Play size={20} className="text-black ml-1" fill="black" />
                </button>
              </div>
              <p className="font-semibold text-white truncate">{track.title}</p>
              <p className="text-sm text-spotify-light-gray truncate">{track.artist?.name}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Albums</h2>
          <Link to="/albums" className="text-sm text-spotify-light-gray hover:text-white font-semibold">
            Show all
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {albums.slice(0, 5).map((album) => (
            <Link
              key={album.id}
              to={`/album/${album.id}`}
              className="bg-spotify-dark p-4 rounded-lg hover:bg-spotify-gray transition-colors group"
            >
              <div className="w-full aspect-square bg-spotify-gray rounded-md mb-4 flex items-center justify-center relative">
                <span className="text-5xl">💿</span>
                <button className="absolute bottom-2 right-2 w-12 h-12 bg-spotify-green rounded-full items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 shadow-lg hidden group-hover:flex">
                  <Play size={20} className="text-black ml-1" fill="black" />
                </button>
              </div>
              <p className="font-semibold text-white truncate">{album.title}</p>
              <p className="text-sm text-spotify-light-gray truncate">
                {album.release_year} • {album.artist?.name}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
