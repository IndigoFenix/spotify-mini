from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from typing import List
from ..core.database import get_db
from ..models.models import Playlist, Track, User, Like, playlist_tracks
from ..schemas.schemas import PlaylistResponse, PlaylistCreate, PlaylistUpdate, PlaylistTrackAction, TrackResponse
from .auth import get_current_user

router = APIRouter(prefix="/playlists", tags=["Playlists"])

def get_playlist_with_like_status(playlist: Playlist, user: User, db: Session) -> dict:
    user_liked_track_ids = set()
    likes = db.query(Like.track_id).filter(Like.user_id == user.id).all()
    user_liked_track_ids = {like.track_id for like in likes}
    
    tracks_with_status = []
    for track in playlist.tracks:
        track_dict = {
            "id": track.id,
            "title": track.title,
            "artist_id": track.artist_id,
            "album_id": track.album_id,
            "duration_seconds": track.duration_seconds,
            "audio_url": track.audio_url,
            "play_count": track.play_count,
            "artist": track.artist,
            "album": track.album,
            "is_liked": track.id in user_liked_track_ids
        }
        tracks_with_status.append(track_dict)
    
    return {
        "id": playlist.id,
        "name": playlist.name,
        "description": playlist.description,
        "owner_id": playlist.owner_id,
        "created_at": playlist.created_at,
        "updated_at": playlist.updated_at,
        "tracks": tracks_with_status
    }

@router.get("/", response_model=List[PlaylistResponse])
def get_playlists(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    playlists = db.query(Playlist).options(
        joinedload(Playlist.tracks).joinedload(Track.artist),
        joinedload(Playlist.tracks).joinedload(Track.album)
    ).filter(Playlist.owner_id == current_user.id).all()
    
    return [get_playlist_with_like_status(p, current_user, db) for p in playlists]

@router.get("/{playlist_id}", response_model=PlaylistResponse)
def get_playlist(
    playlist_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    playlist = db.query(Playlist).options(
        joinedload(Playlist.tracks).joinedload(Track.artist),
        joinedload(Playlist.tracks).joinedload(Track.album)
    ).filter(Playlist.id == playlist_id, Playlist.owner_id == current_user.id).first()
    
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    
    return get_playlist_with_like_status(playlist, current_user, db)

@router.post("/", response_model=PlaylistResponse)
def create_playlist(
    playlist_data: PlaylistCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    playlist = Playlist(
        name=playlist_data.name,
        description=playlist_data.description,
        owner_id=current_user.id
    )
    db.add(playlist)
    db.commit()
    db.refresh(playlist)
    return get_playlist_with_like_status(playlist, current_user, db)

@router.put("/{playlist_id}", response_model=PlaylistResponse)
def update_playlist(
    playlist_id: int,
    playlist_data: PlaylistUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    playlist = db.query(Playlist).filter(
        Playlist.id == playlist_id,
        Playlist.owner_id == current_user.id
    ).first()
    
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    
    if playlist_data.name is not None:
        playlist.name = playlist_data.name
    if playlist_data.description is not None:
        playlist.description = playlist_data.description
    
    db.commit()
    db.refresh(playlist)
    return get_playlist_with_like_status(playlist, current_user, db)

@router.delete("/{playlist_id}")
def delete_playlist(
    playlist_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    playlist = db.query(Playlist).filter(
        Playlist.id == playlist_id,
        Playlist.owner_id == current_user.id
    ).first()
    
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    
    db.delete(playlist)
    db.commit()
    return {"message": "Playlist deleted"}

@router.post("/{playlist_id}/tracks", response_model=PlaylistResponse)
def add_track_to_playlist(
    playlist_id: int,
    action: PlaylistTrackAction,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    playlist = db.query(Playlist).options(
        joinedload(Playlist.tracks).joinedload(Track.artist),
        joinedload(Playlist.tracks).joinedload(Track.album)
    ).filter(
        Playlist.id == playlist_id,
        Playlist.owner_id == current_user.id
    ).first()
    
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    
    track = db.query(Track).filter(Track.id == action.track_id).first()
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    
    if track in playlist.tracks:
        raise HTTPException(status_code=400, detail="Track already in playlist")
    
    playlist.tracks.append(track)
    db.commit()
    db.refresh(playlist)
    return get_playlist_with_like_status(playlist, current_user, db)

@router.delete("/{playlist_id}/tracks/{track_id}", response_model=PlaylistResponse)
def remove_track_from_playlist(
    playlist_id: int,
    track_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    playlist = db.query(Playlist).options(
        joinedload(Playlist.tracks).joinedload(Track.artist),
        joinedload(Playlist.tracks).joinedload(Track.album)
    ).filter(
        Playlist.id == playlist_id,
        Playlist.owner_id == current_user.id
    ).first()
    
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
    
    track = db.query(Track).filter(Track.id == track_id).first()
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    
    if track not in playlist.tracks:
        raise HTTPException(status_code=400, detail="Track not in playlist")
    
    playlist.tracks.remove(track)
    db.commit()
    db.refresh(playlist)
    return get_playlist_with_like_status(playlist, current_user, db)
