import { useState, useEffect, useCallback } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { trackService } from '../services/api';
import type { Track } from '../types';
import { TrackList } from '../components/TrackList';

export function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const debounce = (fn: (...args: unknown[]) => void, delay: number) => {
    let timeoutId: ReturnType<typeof setTimeout>;
    return (...args: unknown[]) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  };

  const searchTracks = useCallback(
    debounce(async (searchQuery: string) => {
      if (!searchQuery.trim()) {
        setResults([]);
        setSearched(false);
        return;
      }
      setLoading(true);
      try {
        const data = await trackService.searchTracks(searchQuery);
        setResults(data);
        setSearched(true);
      } catch (error) {
        console.error('Error searching:', error);
      } finally {
        setLoading(false);
      }
    }, 300),
    []
  );

  useEffect(() => {
    searchTracks(query);
  }, [query, searchTracks]);

  const handleTrackUpdate = (updatedTrack: Track) => {
    setResults((prev) =>
      prev.map((t) => (t.id === updatedTrack.id ? updatedTrack : t))
    );
  };

  return (
    <div>
      <div className="relative max-w-md mb-8">
        <SearchIcon
          size={20}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-spotify-light-gray"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What do you want to listen to?"
          className="w-full pl-12 pr-4 py-3 bg-white rounded-full text-black placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white"
        />
      </div>

      {loading && (
        <div className="flex items-center justify-center h-32">
          <div className="w-8 h-8 border-4 border-spotify-green border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {!loading && searched && results.length === 0 && (
        <div className="text-center py-12">
          <p className="text-xl font-semibold text-white mb-2">No results found</p>
          <p className="text-spotify-light-gray">
            Try searching for something else
          </p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">Songs</h2>
          <TrackList tracks={results} onTrackUpdate={handleTrackUpdate} />
        </div>
      )}

      {!searched && !loading && (
        <div className="text-center py-12">
          <p className="text-xl font-semibold text-white mb-2">Search for music</p>
          <p className="text-spotify-light-gray">
            Find your favorite songs by title or artist name
          </p>
        </div>
      )}
    </div>
  );
}
