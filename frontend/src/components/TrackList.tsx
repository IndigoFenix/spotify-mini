import { Play, Heart, MoreHorizontal, Plus, Clock, Minus } from 'lucide-react';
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
  playlistId?: number;
  onTrackRemove?: (trackId: number) => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function TrackList({ tracks, showAlbum = true, showIndex = true, onTrackUpdate, playlistId, onTrackRemove }: TrackListProps) {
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

  const handleAddToPlaylist = async (track: Track, targetPlaylistId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await playlistService.addTrack(targetPlaylistId, track.id);
      setShowMenu(null);
    } catch (error) {
      console.error('Error adding to playlist:', error);
    }
  };

  const handleRemoveFromPlaylist = async (track: Track, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!playlistId) return;
    try {
      await playlistService.removeTrack(playlistId, track.id);
      onTrackRemove?.(track.id);
      setShowMenu(null);
    } catch (error) {
      console.error('Error removing from playlist:', error);
    }
  };

  return (
    <div>
      <div className={`grid ${showAlbum ? 'grid-cols-[16px_4fr_2fr_1fr]' : 'grid-cols-[16px_4fr_1fr]'} gap-4 px-4 py-2 text-[#b3b3b3] text-xs font-medium tracking-wider border-b border-[#ffffff1a] mb-2`}>
        <span className="text-center">#</span>
        <span>Title</span>
        {showAlbum && <span>Album</span>}
        <span className="flex justify-end pr-8">
          <Clock size={16} />
        </span>
      </div>

      {tracks.map((track, index) => {
        const isCurrentTrack = currentTrack?.id === track.id;
        return (
          <div
            key={track.id}
            onClick={() => playTrack(track, tracks)}
            className={`grid ${showAlbum ? 'grid-cols-[16px_4fr_2fr_1fr]' : 'grid-cols-[16px_4fr_1fr]'} gap-4 px-4 py-2 text-sm hover:bg-[#ffffff1a] rounded cursor-pointer group items-center`}
          >
            <div className="w-4 text-center text-[#b3b3b3]">
              {showIndex && (
                <>
                  <span className="group-hover:hidden">
                    {isCurrentTrack && isPlaying ? (
                      <span className="text-[#1db954] text-xs">▶</span>
                    ) : (
                      <span className={isCurrentTrack ? 'text-[#1db954]' : ''}>{index + 1}</span>
                    )}
                  </span>
                  <Play
                    size={14}
                    className="text-white hidden group-hover:block"
                    fill="white"
                  />
                </>
              )}
            </div>
            
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-10 h-10 bg-[#282828] rounded flex items-center justify-center flex-shrink-0">
                <span className="text-lg">🎵</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className={`font-medium truncate ${isCurrentTrack ? 'text-[#1db954]' : 'text-white'}`}>
                  {track.title}
                </p>
                <Link
                  to={`/artist/${track.artist_id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="text-[#b3b3b3] hover:text-white hover:underline text-sm truncate block"
                >
                  {track.artist?.name}
                </Link>
              </div>
            </div>
            
            {showAlbum && (
              <div className="text-[#b3b3b3] truncate text-sm">
                {track.album && (
                  <Link
                    to={`/album/${track.album_id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="hover:text-white hover:underline"
                  >
                    {track.album.title}
                  </Link>
                )}
              </div>
            )}
            
            <div className="flex items-center justify-end gap-4">
              {isAuthenticated && (
                <button
                  onClick={(e) => handleLike(track, e)}
                  className={`${track.is_liked ? 'text-[#1db954]' : 'text-[#b3b3b3] opacity-0 group-hover:opacity-100'} hover:text-[#1db954] hover:scale-110 transition-all`}
                >
                  <Heart size={16} fill={track.is_liked ? 'currentColor' : 'none'} />
                </button>
              )}
              
              <span className="text-[#b3b3b3] text-sm min-w-[40px] text-right">
                {formatDuration(track.duration_seconds)}
              </span>
              
              {isAuthenticated && (
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMenu(showMenu === track.id ? null : track.id);
                    }}
                    className="text-[#b3b3b3] opacity-0 group-hover:opacity-100 hover:text-white transition-all"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                  {showMenu === track.id && (
                    <div className="absolute right-0 top-6 bg-[#282828] rounded shadow-2xl z-50 py-1 min-w-[220px]">
                      {playlistId && (
                        <button
                          onClick={(e) => handleRemoveFromPlaylist(track, e)}
                          className="w-full px-3 py-2 text-left text-sm text-[#b3b3b3] hover:text-white hover:bg-[#3e3e3e] flex items-center gap-3 transition-colors border-b border-[#3e3e3e]"
                        >
                          <Minus size={16} />
                          Remove from this playlist
                        </button>
                      )}
                      <p className="px-3 py-2 text-xs text-[#b3b3b3] font-medium">Add to playlist</p>
                      {playlists.map((playlist) => (
                        <button
                          key={playlist.id}
                          onClick={(e) => handleAddToPlaylist(track, playlist.id, e)}
                          className="w-full px-3 py-2 text-left text-sm text-[#b3b3b3] hover:text-white hover:bg-[#3e3e3e] flex items-center gap-3 transition-colors"
                        >
                          <Plus size={16} />
                          {playlist.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
