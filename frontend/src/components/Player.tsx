import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Heart } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { likeService } from '../services/api';
import { useState, useEffect } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || '';

function formatTime(seconds: number): string {
  if (isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function Player() {
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    volume,
    togglePlay,
    setVolume,
    seekTo,
    playNext,
    playPrevious,
  } = usePlayer();
  const { isAuthenticated } = useAuth();
  const [isLiked, setIsLiked] = useState(currentTrack?.is_liked || false);
  const [isMuted, setIsMuted] = useState(false);
  const [prevVolume, setPrevVolume] = useState(volume);

  useEffect(() => {
    setIsLiked(currentTrack?.is_liked || false);
  }, [currentTrack?.id, currentTrack?.is_liked]);

  const handleLike = async () => {
    if (!currentTrack || !isAuthenticated) return;
    try {
      if (isLiked) {
        await likeService.unlikeTrack(currentTrack.id);
        setIsLiked(false);
      } else {
        await likeService.likeTrack(currentTrack.id);
        setIsLiked(true);
      }
    } catch (error) {
      console.error('Error toggling like:', error);
    }
  };

  const toggleMute = () => {
    if (isMuted) {
      setVolume(prevVolume);
      setIsMuted(false);
    } else {
      setPrevVolume(volume);
      setVolume(0);
      setIsMuted(true);
    }
  };

  if (!currentTrack) {
    return (
      <footer className="player-container h-[90px] border-t flex items-center justify-center transition-colors duration-300 bg-[var(--bg-primary)] border-[var(--player-border)]">
        <p className="text-[var(--text-secondary)] text-sm">Select a track to play</p>
      </footer>
    );
  }

  const progressPercent = duration ? (progress / duration) * 100 : 0;

  return (
    <footer className="player-container h-[90px] border-t px-4 grid grid-cols-3 items-center transition-colors duration-300 bg-[var(--bg-primary)] border-[var(--player-border)]">
      <div className="player-track-info flex items-center gap-4">
        <div className="w-14 h-14 bg-[var(--bg-elevated)] rounded flex-shrink-0 overflow-hidden">
          {currentTrack.album?.cover_url ? (
            <img 
              src={`${API_BASE}${currentTrack.album.cover_url}`} 
              alt={currentTrack.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-2xl">🎵</span>
            </div>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-[var(--text-primary)] text-sm font-medium truncate hover:underline cursor-pointer">
            {currentTrack.title}
          </p>
          <p className="text-[var(--text-secondary)] text-xs truncate hover:underline cursor-pointer hover:text-[var(--text-primary)]">
            {currentTrack.artist?.name}
          </p>
        </div>
        {isAuthenticated && (
          <button
            onClick={handleLike}
            className={`ml-4 p-0 ${isLiked ? 'text-[var(--accent-color)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'} transition-colors`}
          >
            <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <div className="player-controls flex flex-col items-center gap-2 max-w-[722px] w-full mx-auto">
        <div className="flex items-center gap-6">
          <button
            onClick={playPrevious}
            className="p-0 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <SkipBack size={22} fill="currentColor" />
          </button>
          <button
            onClick={togglePlay}
            className="play-button w-8 h-8 p-0 rounded-full flex items-center justify-center hover:scale-105 transition-transform bg-[var(--button-primary-bg)]"
          >
            {isPlaying ? (
              <Pause size={18} className="text-[var(--button-primary-text)]" fill="currentColor" />
            ) : (
              <Play size={18} className="ml-0.5 text-[var(--button-primary-text)]" fill="currentColor" />
            )}
          </button>
          <button
            onClick={playNext}
            className="p-0 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <SkipForward size={22} fill="currentColor" />
          </button>
        </div>
        <div className="player-progress flex items-center gap-2 w-full">
          <span className="text-[11px] text-[var(--text-secondary)] w-10 text-right font-medium">
            {formatTime(progress)}
          </span>
          <div className="flex-1 h-1 rounded-full group relative cursor-pointer bg-[var(--progress-track)]"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const percent = (e.clientX - rect.left) / rect.width;
              seekTo(percent * duration);
            }}
          >
            <div 
              className="h-full group-hover:bg-[var(--accent-color)] rounded-full relative transition-colors bg-[var(--progress-fill)]"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-[var(--progress-fill)]" />
            </div>
          </div>
          <span className="text-[11px] text-[var(--text-secondary)] w-10 font-medium">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      <div className="player-volume flex items-center gap-2 justify-end">
        <button onClick={toggleMute} className="p-0 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">
          {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        <div 
          className="w-24 h-1 rounded-full group relative cursor-pointer bg-[var(--progress-track)]"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            setVolume(Math.max(0, Math.min(1, percent)));
            if (percent > 0) setIsMuted(false);
          }}
        >
          <div 
            className="h-full group-hover:bg-[var(--accent-color)] rounded-full relative transition-colors bg-[var(--progress-fill)]"
            style={{ width: `${volume * 100}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity bg-[var(--progress-fill)]" />
          </div>
        </div>
      </div>
    </footer>
  );
}
