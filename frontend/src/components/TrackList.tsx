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
      <div className={`track-row grid ${showAlbum ? 'grid-cols-[16px_4fr_2fr_1fr]' : 'grid-cols-[16px_4fr_1fr]'} gap-4 px-4 py-2 text-[var(--text-secondary)] text-xs font-medium tracking-wider border-b border-[var(--border-color)] mb-2`}>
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
            className={`track-row grid ${showAlbum ? 'grid-cols-[16px_4fr_2fr_1fr]' : 'grid-cols-[16px_4fr_1fr]'} gap-4 px-4 py-2 text-sm hover:bg-[var(--bg-highlight)] rounded cursor-pointer group items-center`}
          >
            <div className="track-row-index w-4 text-center text-[var(--text-secondary)]">
              {showIndex && (
                <>
                  <span className="group-hover:hidden">
                    {isCurrentTrack && isPlaying ? (
                      <span className="text-[var(--accent-color)] text-xs">▶</span>
                    ) : (
                      <span className={isCurrentTrack ? 'text-[var(--accent-color)]' : ''}>{index + 1}</span>
                    )}
                  </span>
                  <Play
                    size={14}
                    className="text-[var(--text-primary)] hidden group-hover:block"
                    fill="currentColor"
                  />
                </>
              )}
            </div>
            
            <div className="track-row-info flex items-center gap-4 min-w-0">
              <div className="w-10 h-10 bg-[var(--bg-elevated)] rounded flex items-center justify-center flex-shrink-0">
                <span className="text-lg">🎵</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className={`font-medium truncate ${isCurrentTrack ? 'text-[var(--accent-color)]' : 'text-[var(--text-primary)]'}`}>
                  {track.title}
                </p>
                <Link
                  to={`/artist/${track.artist_id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline text-sm truncate block"
                >
                  {track.artist?.name}
                </Link>
              </div>
            </div>
            
            {showAlbum && (
              <div className="track-row-album text-[var(--text-secondary)] truncate text-sm">
                {track.album && (
                  <Link
                    to={`/album/${track.album_id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="hover:text-[var(--text-primary)] hover:underline"
                  >
                    {track.album.title}
                  </Link>
                )}
              </div>
            )}
            
            <div className="track-row-actions flex items-center justify-end gap-4">
              {isAuthenticated && (
                <button
                  onClick={(e) => handleLike(track, e)}
                  className={`p-0 ${track.is_liked ? 'text-[var(--accent-color)]' : 'text-[var(--text-secondary)] opacity-0 group-hover:opacity-100'} hover:text-[var(--accent-color)] hover:scale-110 transition-all`}
                >
                  <Heart size={16} fill={track.is_liked ? 'currentColor' : 'none'} />
                </button>
              )}
              
              <span className="text-[var(--text-secondary)] text-sm min-w-[40px] text-right">
                {formatDuration(track.duration_seconds)}
              </span>
              
              {isAuthenticated && (
                <div className="relative">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowMenu(showMenu === track.id ? null : track.id);
                    }}
                    className="p-0 text-[var(--text-secondary)] opacity-0 group-hover:opacity-100 hover:text-[var(--text-primary)] transition-all"
                  >
                    <MoreHorizontal size={18} />
                  </button>
                  {showMenu === track.id && (
                    <div className="track-menu absolute right-0 top-6 bg-[var(--bg-elevated)] rounded-lg shadow-2xl z-50 py-2 min-w-[220px]">
                      {playlistId && (
                        <button
                          onClick={(e) => handleRemoveFromPlaylist(track, e)}
                          className="track-menu-item w-full px-4 py-3 text-left text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-highlight)] flex items-center gap-3 transition-colors border-b border-[var(--border-color)]"
                        >
                          <Minus size={16} />
                          Remove from this playlist
                        </button>
                      )}
                      <p className="px-4 py-2 text-xs text-[var(--text-secondary)] font-medium">Add to playlist</p>
                      {playlists.map((playlist) => (
                        <button
                          key={playlist.id}
                          onClick={(e) => handleAddToPlaylist(track, playlist.id, e)}
                          className="track-menu-item w-full px-4 py-3 text-left text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-highlight)] flex items-center gap-3 transition-colors"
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
