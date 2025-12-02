import { Play, Heart, MoreHorizontal, Plus } from 'lucide-react';
import type { Track, Playlist } from '../types';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { likeService, playlistService } from '../services/api';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

interface TrackListProps {
  tracks: Track[];
  showAlbum?: boolean;
  showIndex?: boolean;
  onTrackUpdate?: (track: Track) => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function TrackList({ tracks, showAlbum = true, showIndex = true, onTrackUpdate }: TrackListProps) {
  const { playTrack, currentTrack, isPlaying } = usePlayer();
  const { isAuthenticated } = useAuth();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [showMenu, setShowMenu] = useState<number | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      playlistService.getPlaylists().then(setPlaylists).catch(console.error);
    }
  }, [isAuthenticated]);

  const handleLike = async (track: Track, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) return;
    try {
      if (track.is_liked) {
        await likeService.unlikeTrack(track.id);
        onTrackUpdate?.({ ...track, is_liked: false });
      } else {
        await likeService.likeTrack(track.id);
        onTrackUpdate?.({ ...track, is_liked: true });
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const handleAddToPlaylist = async (track: Track, playlistId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await playlistService.addTrack(playlistId, track.id);
      setShowMenu(null);
    } catch (error) {
      console.error('Error adding to playlist:', error);
    }
  };

  return (
    <div className="mt-4">
      <div className="grid grid-cols-[auto_1fr_1fr_auto_auto] gap-4 px-4 py-2 text-spotify-light-gray text-xs uppercase tracking-wider border-b border-gray-800">
        {showIndex && <span>#</span>}
        {!showIndex && <span></span>}
        <span>Title</span>
        {showAlbum && <span>Album</span>}
        {!showAlbum && <span></span>}
        <span></span>
        <span className="text-right">Duration</span>
      </div>

      {tracks.map((track, index) => {
        const isCurrentTrack = currentTrack?.id === track.id;
        return (
          <div
            key={track.id}
            onClick={() => playTrack(track, tracks)}
            className="grid grid-cols-[auto_1fr_1fr_auto_auto] gap-4 px-4 py-3 text-sm hover:bg-white/10 rounded-md cursor-pointer group items-center"
          >
            <div className="w-4 text-spotify-light-gray">
              {showIndex ? (
                <span className="group-hover:hidden">
                  {isCurrentTrack && isPlaying ? (
                    <span className="text-spotify-green">♫</span>
                  ) : (
                    index + 1
                  )}
                </span>
              ) : null}
              <Play
                size={14}
                className={`text-white ${showIndex ? 'hidden group-hover:block' : 'opacity-0 group-hover:opacity-100'}`}
              />
            </div>
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 bg-spotify-dark rounded flex items-center justify-center flex-shrink-0">
                <span className="text-lg">🎵</span>
              </div>
              <div className="min-w-0">
                <p className={`font-medium truncate ${isCurrentTrack ? 'text-spotify-green' : 'text-white'}`}>
                  {track.title}
                </p>
                <Link
                  to={`/artist/${track.artist_id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="text-spotify-light-gray hover:text-white hover:underline truncate block"
                >
                  {track.artist?.name}
                </Link>
              </div>
            </div>
            <div className="text-spotify-light-gray truncate">
              {showAlbum && track.album && (
                <Link
                  to={`/album/${track.album_id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="hover:text-white hover:underline"
                >
                  {track.album.title}
                </Link>
              )}
            </div>
            <div className="flex items-center gap-3">
              {isAuthenticated && (
                <>
                  <button
                    onClick={(e) => handleLike(track, e)}
                    className={`${track.is_liked ? 'text-spotify-green' : 'text-spotify-light-gray opacity-0 group-hover:opacity-100'} hover:scale-110 transition-all`}
                  >
                    <Heart size={16} fill={track.is_liked ? 'currentColor' : 'none'} />
                  </button>
                  <div className="relative">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowMenu(showMenu === track.id ? null : track.id);
                      }}
                      className="text-spotify-light-gray opacity-0 group-hover:opacity-100 hover:text-white"
                    >
                      <MoreHorizontal size={16} />
                    </button>
                    {showMenu === track.id && (
                      <div className="absolute right-0 top-6 bg-spotify-gray rounded-md shadow-xl z-50 py-2 min-w-[200px]">
                        <p className="px-4 py-2 text-xs text-spotify-light-gray uppercase">Add to playlist</p>
                        {playlists.map((playlist) => (
                          <button
                            key={playlist.id}
                            onClick={(e) => handleAddToPlaylist(track, playlist.id, e)}
                            className="w-full px-4 py-2 text-left text-white hover:bg-white/10 flex items-center gap-2"
                          >
                            <Plus size={14} />
                            {playlist.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
            <span className="text-spotify-light-gray text-right">
              {formatDuration(track.duration_seconds)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
