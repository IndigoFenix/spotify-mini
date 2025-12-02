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

## Docker Deployment

This project includes complete Docker configuration files for easy deployment.

### Docker Files Included

- `Dockerfile` - Backend container (Python/FastAPI)
- `frontend/Dockerfile` - Frontend container (Node.js build + Nginx)
- `frontend/nginx.conf` - Nginx configuration with API proxy
- `docker-compose.yml` - Full stack orchestration
- `requirements.txt` - Python dependencies
- `.dockerignore` - Exclude unnecessary files from builds

### Quick Start with Docker

1. Clone the repository and navigate to the project directory

2. Create a `.env` file with your secrets:
```bash
DB_PASSWORD=your-secure-password
SESSION_SECRET=your-jwt-secret-key
```

3. Build and run:
```bash
docker-compose up --build
```

4. Access the app:
   - Frontend: http://localhost
   - Backend API: http://localhost:8000

### Individual Container Commands

Build and run backend only:
```bash
docker build -t spotify-backend .
docker run -p 8000:8000 -e DATABASE_URL="postgresql://..." spotify-backend
```

Build and run frontend only:
```bash
cd frontend
docker build -t spotify-frontend .
docker run -p 80:80 spotify-frontend
```

### Production Considerations

- Change default passwords in `.env`
- Use proper SSL/TLS certificates
- Consider using Docker Swarm or Kubernetes for scaling
- Set up proper logging and monitoring
- Use a reverse proxy like Traefik for SSL termination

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
