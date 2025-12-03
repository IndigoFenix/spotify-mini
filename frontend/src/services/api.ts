import axios from 'axios';
import type { Track, Album, Artist, Playlist, User, PaginatedTracks } from '../types';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  signup: async (email: string, username: string, password: string) => {
    const response = await api.post('/auth/signup', { email, username, password });
    return response.data;
  },
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  getMe: async (): Promise<User> => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export const trackService = {
  getTracks: async (skip = 0, limit = 20): Promise<Track[]> => {
    const response = await api.get(`/tracks/?skip=${skip}&limit=${limit}`);
    return response.data;
  },
  getTrack: async (id: number): Promise<Track> => {
    const response = await api.get(`/tracks/${id}`);
    return response.data;
  },
  searchTracks: async (query: string, page = 1, perPage = 10): Promise<PaginatedTracks> => {
    const response = await api.get(`/tracks/search?q=${encodeURIComponent(query)}&page=${page}&per_page=${perPage}`);
    return response.data;
  },
  incrementPlayCount: async (id: number) => {
    await api.post(`/tracks/${id}/play`);
  },
};

export const artistService = {
  getArtists: async (skip = 0, limit = 20): Promise<Artist[]> => {
    const response = await api.get(`/artists/?skip=${skip}&limit=${limit}`);
    return response.data;
  },
  getArtist: async (id: number): Promise<Artist> => {
    const response = await api.get(`/artists/${id}`);
    return response.data;
  },
  getArtistTracks: async (id: number): Promise<Track[]> => {
    const response = await api.get(`/artists/${id}/tracks`);
    return response.data;
  },
  getArtistAlbums: async (id: number): Promise<Album[]> => {
    const response = await api.get(`/artists/${id}/albums`);
    return response.data;
  },
};

export const albumService = {
  getAlbums: async (skip = 0, limit = 20): Promise<Album[]> => {
    const response = await api.get(`/albums/?skip=${skip}&limit=${limit}`);
    return response.data;
  },
  getAlbum: async (id: number): Promise<Album> => {
    const response = await api.get(`/albums/${id}`);
    return response.data;
  },
  getAlbumTracks: async (id: number): Promise<Track[]> => {
    const response = await api.get(`/albums/${id}/tracks`);
    return response.data;
  },
};

export const playlistService = {
  getPlaylists: async (): Promise<Playlist[]> => {
    const response = await api.get('/playlists/');
    return response.data;
  },
  getPlaylist: async (id: number): Promise<Playlist> => {
    const response = await api.get(`/playlists/${id}`);
    return response.data;
  },
  createPlaylist: async (name: string, description?: string): Promise<Playlist> => {
    const response = await api.post('/playlists/', { name, description });
    return response.data;
  },
  updatePlaylist: async (id: number, name?: string, description?: string): Promise<Playlist> => {
    const response = await api.put(`/playlists/${id}`, { name, description });
    return response.data;
  },
  deletePlaylist: async (id: number) => {
    await api.delete(`/playlists/${id}`);
  },
  addTrack: async (playlistId: number, trackId: number): Promise<Playlist> => {
    const response = await api.post(`/playlists/${playlistId}/tracks`, { track_id: trackId });
    return response.data;
  },
  removeTrack: async (playlistId: number, trackId: number): Promise<Playlist> => {
    const response = await api.delete(`/playlists/${playlistId}/tracks/${trackId}`);
    return response.data;
  },
};

export const likeService = {
  getLikedTracks: async (): Promise<Track[]> => {
    const response = await api.get('/likes/');
    return response.data;
  },
  likeTrack: async (trackId: number) => {
    const response = await api.post(`/likes/${trackId}`);
    return response.data;
  },
  unlikeTrack: async (trackId: number) => {
    const response = await api.delete(`/likes/${trackId}`);
    return response.data;
  },
};

export default api;
