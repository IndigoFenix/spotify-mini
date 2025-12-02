# Spotify Clone

A full-featured music streaming application clone built with React, TypeScript, FastAPI, and PostgreSQL.

## Overview

This project is a Spotify-inspired music streaming platform that allows users to:
- Browse a catalog of tracks, albums, and artists
- Search for tracks by title or artist name
- Create and manage playlists (CRUD operations)
- Like/unlike tracks with a "Liked Songs" virtual playlist
- Play 30-second audio previews
- Sign up and log in with email/password authentication

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **React Router v6** for navigation
- **Tailwind CSS** for styling
- **Axios** for API requests
- **Lucide React** for icons

### Backend
- **FastAPI** (Python)
- **SQLAlchemy ORM**
- **PostgreSQL** database
- **JWT authentication** (python-jose)
- **Password hashing** (passlib with bcrypt)

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── core/           # Config, database, security
│   │   ├── models/         # SQLAlchemy models
│   │   ├── routes/         # API endpoints
│   │   ├── schemas/        # Pydantic schemas
│   │   └── services/       # Business logic
│   ├── seed_data.json      # Initial data
│   └── seed.py             # Database seeder
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── context/        # Auth and Player context
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service
│   │   └── types/          # TypeScript types
│   └── ...
├── assets/
│   └── audio/              # Sample MP3 files
├── run.py                  # Backend entry point
└── replit.md               # This file
```

## Features

### Core Features
- **Catalog Browsing**: View tracks, albums, and artists with details
- **Search**: Search tracks by title or artist name
- **Playlists**: Create, rename, delete playlists; add/remove tracks
- **Audio Playback**: Play 30-second previews with controls
- **Authentication**: Email/password signup and login with JWT tokens

### Additional Features
- **Likes**: Like/unlike tracks with "Liked Songs" playlist
- **Keyboard Shortcuts**: Space to toggle play/pause
- **Responsive Design**: Dark Spotify-inspired UI

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create account
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Tracks
- `GET /api/tracks/` - List all tracks
- `GET /api/tracks/{id}` - Get track details
- `GET /api/tracks/search?q=` - Search tracks
- `POST /api/tracks/{id}/play` - Increment play count

### Albums
- `GET /api/albums/` - List all albums
- `GET /api/albums/{id}` - Get album details
- `GET /api/albums/{id}/tracks` - Get album tracks

### Artists
- `GET /api/artists/` - List all artists
- `GET /api/artists/{id}` - Get artist details
- `GET /api/artists/{id}/tracks` - Get artist tracks
- `GET /api/artists/{id}/albums` - Get artist albums

### Playlists (authenticated)
- `GET /api/playlists/` - List user's playlists
- `POST /api/playlists/` - Create playlist
- `PUT /api/playlists/{id}` - Update playlist
- `DELETE /api/playlists/{id}` - Delete playlist
- `POST /api/playlists/{id}/tracks` - Add track
- `DELETE /api/playlists/{id}/tracks/{track_id}` - Remove track

### Likes (authenticated)
- `GET /api/likes/` - Get liked tracks
- `POST /api/likes/{track_id}` - Like track
- `DELETE /api/likes/{track_id}` - Unlike track

## Docker Migration

To migrate this project to Docker:

1. Create `Dockerfile` for backend:
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY backend/ ./backend/
COPY run.py .
COPY assets/ ./assets/
CMD ["python", "run.py"]
```

2. Create `Dockerfile` for frontend:
```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ .
RUN npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
```

3. Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: spotify_clone
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    volumes:
      - pgdata:/var/lib/postgresql/data

  backend:
    build: .
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql://postgres:password@db:5432/spotify_clone
    depends_on:
      - db

  frontend:
    build:
      context: ./frontend
    ports:
      - "80:80"
    depends_on:
      - backend

volumes:
  pgdata:
```

## Environment Variables

- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - JWT secret key

## Recent Changes

- Initial project setup with full Spotify clone features
- React frontend with Tailwind CSS dark theme
- FastAPI backend with PostgreSQL database
- JWT authentication
- Audio player with playback controls
- Playlist management with CRUD operations
- Like/unlike functionality
