from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from typing import List
from ..core.database import get_db
from ..models.models import Artist, Track, Album
from ..schemas.schemas import ArtistResponse, ArtistCreate, TrackResponse, AlbumResponse
from .auth import get_current_user, get_optional_user
from ..models.models import User, Like

router = APIRouter(prefix="/artists", tags=["Artists"])

@router.get("/", response_model=List[ArtistResponse])
def get_artists(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    artists = db.query(Artist).offset(skip).limit(limit).all()
    return artists

@router.get("/{artist_id}", response_model=ArtistResponse)
def get_artist(artist_id: int, db: Session = Depends(get_db)):
    artist = db.query(Artist).filter(Artist.id == artist_id).first()
    if not artist:
        raise HTTPException(status_code=404, detail="Artist not found")
    return artist

@router.get("/{artist_id}/tracks", response_model=List[TrackResponse])
def get_artist_tracks(
    artist_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_optional_user)
):
    artist = db.query(Artist).filter(Artist.id == artist_id).first()
    if not artist:
        raise HTTPException(status_code=404, detail="Artist not found")
    
    tracks = db.query(Track).options(
        joinedload(Track.artist),
        joinedload(Track.album)
    ).filter(Track.artist_id == artist_id).offset(skip).limit(limit).all()
    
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

@router.get("/{artist_id}/albums", response_model=List[AlbumResponse])
def get_artist_albums(
    artist_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    artist = db.query(Artist).filter(Artist.id == artist_id).first()
    if not artist:
        raise HTTPException(status_code=404, detail="Artist not found")
    
    albums = db.query(Album).options(
        joinedload(Album.artist)
    ).filter(Album.artist_id == artist_id).offset(skip).limit(limit).all()
    return albums

@router.post("/", response_model=ArtistResponse)
def create_artist(
    artist_data: ArtistCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Only admins can create artists")
    
    artist = Artist(**artist_data.model_dump())
    db.add(artist)
    db.commit()
    db.refresh(artist)
    return artist
