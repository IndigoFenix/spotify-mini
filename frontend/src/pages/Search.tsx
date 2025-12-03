import { useState, useEffect, useCallback } from 'react';
import { Search as SearchIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { trackService } from '../services/api';
import type { Track } from '../types';
import { TrackList } from '../components/TrackList';

const ITEMS_PER_PAGE = 10;

export function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const debounce = <T extends unknown[]>(fn: (...args: T) => void, delay: number) => {
    let timeoutId: ReturnType<typeof setTimeout>;
    return (...args: T) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => fn(...args), delay);
    };
  };

  const searchTracks = useCallback(
    debounce(async (searchQuery: string, page: number) => {
      if (!searchQuery.trim()) {
        setResults([]);
        setSearched(false);
        setTotalPages(1);
        setTotalResults(0);
        return;
      }
      setLoading(true);
      try {
        const data = await trackService.searchTracks(searchQuery, page, ITEMS_PER_PAGE);
        setResults(data.tracks);
        setTotalPages(data.total_pages);
        setTotalResults(data.total);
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
    setCurrentPage(1);
    searchTracks(query, 1);
  }, [query]);

  useEffect(() => {
    if (query.trim()) {
      searchTracks(query, currentPage);
    }
  }, [currentPage]);

  const handleTrackUpdate = (updatedTrack: Track) => {
    setResults((prev) =>
      prev.map((t) => (t.id === updatedTrack.id ? updatedTrack : t))
    );
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages + 2) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      
      if (currentPage > 3) {
        pages.push('...');
      }
      
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      
      if (currentPage < totalPages - 2) {
        pages.push('...');
      }
      
      pages.push(totalPages);
    }

    return (
      <div className="pagination-container flex items-center justify-center gap-2 mt-8 mb-4">
        <button
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage === 1}
          className="pagination-btn w-10 h-10 rounded-full flex items-center justify-center bg-[var(--bg-elevated)] hover:bg-[var(--bg-highlight)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronLeft size={20} className="text-[var(--text-primary)]" />
        </button>
        
        {pages.map((page, index) => (
          typeof page === 'number' ? (
            <button
              key={index}
              onClick={() => goToPage(page)}
              className={`pagination-btn w-10 h-10 rounded-full flex items-center justify-center font-medium transition-colors ${
                currentPage === page
                  ? 'bg-[var(--accent-color)] text-[var(--text-inverse)]'
                  : 'bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:bg-[var(--bg-highlight)]'
              }`}
            >
              {page}
            </button>
          ) : (
            <span key={index} className="pagination-ellipsis px-2 text-[var(--text-secondary)]">
              {page}
            </span>
          )
        ))}
        
        <button
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="pagination-btn w-10 h-10 rounded-full flex items-center justify-center bg-[var(--bg-elevated)] hover:bg-[var(--bg-highlight)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight size={20} className="text-[var(--text-primary)]" />
        </button>
      </div>
    );
  };

  return (
    <div className="pb-8">
      <div className="search-container relative max-w-[400px] mt-2 mb-10 mx-1">
        <SearchIcon
          size={24}
          className="absolute left-5 top-1/2 -translate-y-1/2 text-[var(--search-icon)]"
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What do you want to listen to?"
          className="search-input w-full pl-14 pr-6 py-4 rounded-full text-base font-medium focus:outline-none focus:ring-2 focus:ring-[var(--accent-color)] shadow-lg transition-colors bg-[var(--search-bg)] text-[var(--search-text)] placeholder-[var(--search-placeholder)]"
        />
      </div>

      {loading && (
        <div className="flex items-center justify-center h-32">
          <div className="loading-spinner w-8 h-8 border-4 border-[var(--accent-color)] border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}

      {!loading && searched && results.length === 0 && (
        <div className="empty-state text-center py-16">
          <p className="text-xl font-bold text-[var(--text-primary)] mb-2">No results found</p>
          <p className="text-[var(--text-secondary)]">
            Try searching for something else
          </p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-5">
            <h2 className="section-title text-2xl font-bold text-[var(--text-primary)]">Songs</h2>
            <p className="search-results-count text-sm text-[var(--text-secondary)]">
              {totalResults} result{totalResults !== 1 ? 's' : ''} found
            </p>
          </div>
          <TrackList tracks={results} onTrackUpdate={handleTrackUpdate} />
          {renderPagination()}
        </div>
      )}

      {!searched && !loading && (
        <div className="empty-state text-center py-16">
          <h2 className="section-title text-2xl font-bold text-[var(--text-primary)] mb-4">Search for music</h2>
          <p className="text-[var(--text-secondary)]">
            Find your favorite songs by title or artist name
          </p>
        </div>
      )}
    </div>
  );
}
