export interface Artist {
  id: number;
  name: string;
  bio?: string;
  image_url?: string;
  monthly_listeners: number;
}

export interface Album {
  id: number;
  title: string;
  artist_id: number;
  release_year?: number;
  cover_url?: string;
  artist?: Artist;
}

export interface Track {
  id: number;
  title: string;
  artist_id: number;
  album_id?: number;
  duration_seconds: number;
  audio_url?: string;
  play_count: number;
  artist?: Artist;
  album?: Album;
  is_liked?: boolean;
}

export interface Playlist {
  id: number;
  name: string;
  description?: string;
  owner_id: number;
  created_at: string;
  updated_at: string;
  tracks: Track[];
}

export interface User {
  id: number;
  email: string;
  username: string;
  is_admin: boolean;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface PaginatedTracks {
  tracks: Track[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}
