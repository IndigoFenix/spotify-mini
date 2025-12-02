import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play } from 'lucide-react';
import { artistService } from '../services/api';
import type { Artist as ArtistType, Track, Album } from '../types';
import { TrackList } from '../components/TrackList';
import { usePlayer } from '../context/PlayerContext';

export function Artist() {
  const { id } = useParams<{ id: string }>();
  const [artist, setArtist] = useState<ArtistType | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const { playTrack } = usePlayer();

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

  const handlePlayAll = () => {
    if (tracks.length > 0) {
      playTrack(tracks[0], tracks);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-spotify-green border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!artist) {
    return (
      <div className="text-center py-12">
        <p className="text-xl font-semibold text-white">Artist not found</p>
      </div>
    );
  }

  return (
    <div>
      <div className="relative h-80 -mx-8 -mt-16 mb-8">
        <div className="absolute inset-0 bg-gradient-to-b from-spotify-gray to-transparent"></div>
        <div className="absolute bottom-0 left-8 flex items-end gap-6">
          <div className="w-48 h-48 bg-spotify-gray rounded-full shadow-xl flex items-center justify-center">
            <span className="text-7xl">🎤</span>
          </div>
          <div>
            <p className="text-sm text-white">Artist</p>
            <h1 className="text-6xl font-bold text-white my-4">{artist.name}</h1>
            <p className="text-spotify-light-gray">
              {artist.monthly_listeners?.toLocaleString()} monthly listeners
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={handlePlayAll}
          disabled={tracks.length === 0}
          className="w-14 h-14 bg-spotify-green rounded-full flex items-center justify-center hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Play size={28} className="text-black ml-1" fill="black" />
        </button>
      </div>

      {artist.bio && (
        <div className="mb-8">
          <p className="text-spotify-light-gray">{artist.bio}</p>
        </div>
      )}

      <section className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-4">Popular</h2>
        <TrackList
          tracks={tracks.slice(0, 5)}
          showAlbum={true}
          showIndex={true}
          onTrackUpdate={handleTrackUpdate}
        />
      </section>

      {albums.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-white mb-4">Discography</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {albums.map((album) => (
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
                <p className="text-sm text-spotify-light-gray">{album.release_year}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
