from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    username: str
    is_admin: bool
    created_at: datetime
    
    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    user_id: Optional[int] = None

class ArtistBase(BaseModel):
    name: str
    bio: Optional[str] = None
    image_url: Optional[str] = None
    monthly_listeners: Optional[int] = 0

class ArtistCreate(ArtistBase):
    pass

class ArtistResponse(ArtistBase):
    id: int
    
    class Config:
        from_attributes = True

class AlbumBase(BaseModel):
    title: str
    artist_id: int
    release_year: Optional[int] = None
    cover_url: Optional[str] = None

class AlbumCreate(AlbumBase):
    pass

class AlbumResponse(AlbumBase):
    id: int
    artist: Optional[ArtistResponse] = None
    
    class Config:
        from_attributes = True

class TrackBase(BaseModel):
    title: str
    artist_id: int
    album_id: Optional[int] = None
    duration_seconds: int
    audio_url: Optional[str] = None

class TrackCreate(TrackBase):
    pass

class TrackResponse(TrackBase):
    id: int
    play_count: int
    artist: Optional[ArtistResponse] = None
    album: Optional[AlbumResponse] = None
    is_liked: Optional[bool] = False
    
    class Config:
        from_attributes = True

class PlaylistBase(BaseModel):
    name: str
    description: Optional[str] = None

class PlaylistCreate(PlaylistBase):
    pass

class PlaylistUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class PlaylistResponse(PlaylistBase):
    id: int
    owner_id: int
    created_at: datetime
    updated_at: datetime
    tracks: List[TrackResponse] = []
    
    class Config:
        from_attributes = True

class PlaylistTrackAction(BaseModel):
    track_id: int

class LikeResponse(BaseModel):
    id: int
    user_id: int
    track_id: int
    created_at: datetime
    track: Optional[TrackResponse] = None
    
    class Config:
        from_attributes = True

class SearchQuery(BaseModel):
    q: str
    limit: Optional[int] = 20
    offset: Optional[int] = 0

class PaginatedTracksResponse(BaseModel):
    tracks: List[TrackResponse]
    total: int
    page: int
    per_page: int
    total_pages: int
