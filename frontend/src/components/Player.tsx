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
      <footer className="h-[90px] bg-black border-t border-[#282828] flex items-center justify-center">
        <p className="text-[#b3b3b3] text-sm">Select a track to play</p>
      </footer>
    );
  }

  const progressPercent = duration ? (progress / duration) * 100 : 0;

  return (
    <footer className="h-[90px] bg-black border-t border-[#282828] px-4 grid grid-cols-3 items-center">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 bg-[#282828] rounded flex-shrink-0 overflow-hidden">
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
          <p className="text-white text-sm font-medium truncate hover:underline cursor-pointer">
            {currentTrack.title}
          </p>
          <p className="text-[#b3b3b3] text-xs truncate hover:underline cursor-pointer hover:text-white">
            {currentTrack.artist?.name}
          </p>
        </div>
        {isAuthenticated && (
          <button
            onClick={handleLike}
            className={`ml-4 ${isLiked ? 'text-[#1db954]' : 'text-[#b3b3b3] hover:text-white'} transition-colors`}
          >
            <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <div className="flex flex-col items-center gap-2 max-w-[722px] w-full mx-auto">
        <div className="flex items-center gap-6">
          <button
            onClick={playPrevious}
            className="text-[#b3b3b3] hover:text-white transition-colors"
          >
            <SkipBack size={22} fill="currentColor" />
          </button>
          <button
            onClick={togglePlay}
            className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:scale-105 transition-transform"
          >
            {isPlaying ? (
              <Pause size={18} className="text-black" fill="black" />
            ) : (
              <Play size={18} className="text-black ml-0.5" fill="black" />
            )}
          </button>
          <button
            onClick={playNext}
            className="text-[#b3b3b3] hover:text-white transition-colors"
          >
            <SkipForward size={22} fill="currentColor" />
          </button>
        </div>
        <div className="flex items-center gap-2 w-full">
          <span className="text-[11px] text-[#b3b3b3] w-10 text-right font-medium">
            {formatTime(progress)}
          </span>
          <div className="flex-1 h-1 bg-[#4d4d4d] rounded-full group relative cursor-pointer"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const percent = (e.clientX - rect.left) / rect.width;
              seekTo(percent * duration);
            }}
          >
            <div 
              className="h-full bg-white group-hover:bg-[#1db954] rounded-full relative transition-colors"
              style={{ width: `${progressPercent}%` }}
            >
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
          <span className="text-[11px] text-[#b3b3b3] w-10 font-medium">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 justify-end">
        <button onClick={toggleMute} className="text-[#b3b3b3] hover:text-white transition-colors">
          {isMuted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
        <div 
          className="w-24 h-1 bg-[#4d4d4d] rounded-full group relative cursor-pointer"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const percent = (e.clientX - rect.left) / rect.width;
            setVolume(Math.max(0, Math.min(1, percent)));
            if (percent > 0) setIsMuted(false);
          }}
        >
          <div 
            className="h-full bg-white group-hover:bg-[#1db954] rounded-full relative transition-colors"
            style={{ width: `${volume * 100}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
      </div>
    </footer>
  );
}
