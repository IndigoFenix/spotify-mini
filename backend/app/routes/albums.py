from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from typing import List
from ..core.database import get_db
from ..models.models import Album, Track, User, Like
from ..schemas.schemas import AlbumResponse, AlbumCreate, TrackResponse
from .auth import get_current_user, get_optional_user

router = APIRouter(prefix="/albums", tags=["Albums"])

@router.get("/", response_model=List[AlbumResponse])
def get_albums(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    albums = db.query(Album).options(
        joinedload(Album.artist)
    ).offset(skip).limit(limit).all()
    return albums

@router.get("/{album_id}", response_model=AlbumResponse)
def get_album(album_id: int, db: Session = Depends(get_db)):
    album = db.query(Album).options(
        joinedload(Album.artist)
    ).filter(Album.id == album_id).first()
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")
    return album

@router.get("/{album_id}/tracks", response_model=List[TrackResponse])
def get_album_tracks(
    album_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_optional_user)
):
    album = db.query(Album).filter(Album.id == album_id).first()
    if not album:
        raise HTTPException(status_code=404, detail="Album not found")
    
    tracks = db.query(Track).options(
        joinedload(Track.artist),
        joinedload(Track.album)
    ).filter(Track.album_id == album_id).all()
    
    user_liked_track_ids = set()
    if current_user:
        likes = db.query(Like.track_id).filter(Like.user_id == current_user.id).all()
        user_liked_track_ids = {like.track_id for like in likes}
    
    result = []
    for track in tracks:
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
        result.append(track_dict)
    return result

@router.post("/", response_model=AlbumResponse)
def create_album(
    album_data: AlbumCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Only admins can create albums")
    
    album = Album(**album_data.model_dump())
    db.add(album)
    db.commit()
    db.refresh(album)
    return album
