from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import List
from ..core.database import get_db
from ..models.models import Like, Track, User
from ..schemas.schemas import LikeResponse, TrackResponse
from .auth import get_current_user

router = APIRouter(prefix="/likes", tags=["Likes"])

@router.get("/", response_model=List[TrackResponse])
def get_liked_tracks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    likes = db.query(Like).options(
        joinedload(Like.track).joinedload(Track.artist),
        joinedload(Like.track).joinedload(Track.album)
    ).filter(Like.user_id == current_user.id).all()
    
    result = []
    for like in likes:
        track = like.track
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
            "is_liked": True
        }
        result.append(track_dict)
    return result

@router.post("/{track_id}")
def like_track(
    track_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    track = db.query(Track).filter(Track.id == track_id).first()
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    
    existing_like = db.query(Like).filter(
        Like.user_id == current_user.id,
        Like.track_id == track_id
    ).first()
    
    if existing_like:
        raise HTTPException(status_code=400, detail="Track already liked")
    
    like = Like(user_id=current_user.id, track_id=track_id)
    db.add(like)
    db.commit()
    return {"message": "Track liked", "is_liked": True}

@router.delete("/{track_id}")
def unlike_track(
    track_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    like = db.query(Like).filter(
        Like.user_id == current_user.id,
        Like.track_id == track_id
    ).first()
    
    if not like:
        raise HTTPException(status_code=404, detail="Like not found")
    
    db.delete(like)
    db.commit()
    return {"message": "Track unliked", "is_liked": False}
