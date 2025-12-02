import { Play, Pause, SkipBack, SkipForward, Volume2, Heart } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { useAuth } from '../context/AuthContext';
import { likeService } from '../services/api';
import { useState } from 'react';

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

  if (!currentTrack) {
    return (
      <footer className="h-24 bg-spotify-gray border-t border-gray-800 flex items-center justify-center">
        <p className="text-spotify-light-gray text-sm">Select a track to play</p>
      </footer>
    );
  }

  return (
    <footer className="h-24 bg-spotify-gray border-t border-gray-800 px-4 flex items-center justify-between">
      <div className="flex items-center gap-4 w-1/4">
        <div className="w-14 h-14 bg-spotify-dark rounded flex items-center justify-center">
          <span className="text-2xl">🎵</span>
        </div>
        <div>
          <p className="text-white text-sm font-medium truncate max-w-[150px]">
            {currentTrack.title}
          </p>
          <p className="text-spotify-light-gray text-xs truncate max-w-[150px]">
            {currentTrack.artist?.name}
          </p>
        </div>
        {isAuthenticated && (
          <button
            onClick={handleLike}
            className={`${isLiked ? 'text-spotify-green' : 'text-spotify-light-gray'} hover:scale-110 transition-transform`}
          >
            <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
          </button>
        )}
      </div>

      <div className="flex flex-col items-center gap-2 w-2/4 max-w-xl">
        <div className="flex items-center gap-6">
          <button
            onClick={playPrevious}
            className="text-spotify-light-gray hover:text-white transition-colors"
          >
            <SkipBack size={20} />
          </button>
          <button
            onClick={togglePlay}
            className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:scale-105 transition-transform"
          >
            {isPlaying ? (
              <Pause size={16} className="text-black" />
            ) : (
              <Play size={16} className="text-black ml-0.5" />
            )}
          </button>
          <button
            onClick={playNext}
            className="text-spotify-light-gray hover:text-white transition-colors"
          >
            <SkipForward size={20} />
          </button>
        </div>
        <div className="flex items-center gap-2 w-full">
          <span className="text-xs text-spotify-light-gray w-10 text-right">
            {formatTime(progress)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={progress}
            onChange={(e) => seekTo(Number(e.target.value))}
            className="flex-1 h-1 bg-gray-600 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
          />
          <span className="text-xs text-spotify-light-gray w-10">
            {formatTime(duration)}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 w-1/4 justify-end">
        <Volume2 size={20} className="text-spotify-light-gray" />
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          className="w-24 h-1 bg-gray-600 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
        />
      </div>
    </footer>
  );
}
