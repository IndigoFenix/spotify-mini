from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_
from typing import List, Optional, Any
from ..core.database import get_db
from ..models.models import Track, Like, User, Artist
from ..schemas.schemas import TrackResponse, TrackCreate
from .auth import get_current_user, get_optional_user

router = APIRouter(prefix="/tracks", tags=["Tracks"])

def add_like_status(tracks: List[Any], user: Optional[Any], db: Session) -> List[dict]:
    result = []
    user_liked_track_ids: set = set()
    if user:
        likes = db.query(Like.track_id).filter(Like.user_id == user.id).all()
        user_liked_track_ids = {like.track_id for like in likes}
    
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

@router.get("/", response_model=List[TrackResponse])
def get_tracks(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    tracks = db.query(Track).options(
        joinedload(Track.artist),
        joinedload(Track.album)
    ).offset(skip).limit(limit).all()
    return add_like_status(tracks, current_user, db)

@router.get("/search", response_model=List[TrackResponse])
def search_tracks(
    q: str = Query(..., min_length=1),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    search_term = f"%{q}%"
    tracks = db.query(Track).options(
        joinedload(Track.artist),
        joinedload(Track.album)
    ).join(Track.artist).filter(
        or_(
            Track.title.ilike(search_term),
            Artist.name.ilike(search_term)
        )
    ).offset(skip).limit(limit).all()
    return add_like_status(tracks, current_user, db)

@router.get("/{track_id}", response_model=TrackResponse)
def get_track(
    track_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    track = db.query(Track).options(
        joinedload(Track.artist),
        joinedload(Track.album)
    ).filter(Track.id == track_id).first()
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    
    result = add_like_status([track], current_user, db)
    return result[0]

@router.post("/", response_model=TrackResponse)
def create_track(
    track_data: TrackCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Only admins can create tracks")
    
    track = Track(**track_data.model_dump())
    db.add(track)
    db.commit()
    db.refresh(track)
    return track

@router.post("/{track_id}/play")
def increment_play_count(track_id: int, db: Session = Depends(get_db)):
    track = db.query(Track).filter(Track.id == track_id).first()
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    track.play_count += 1
    db.commit()
    return {"message": "Play count incremented"}
