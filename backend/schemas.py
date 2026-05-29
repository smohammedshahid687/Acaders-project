from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime

# User Schemas
class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse

# Track Schemas
class TrackBase(BaseModel):
    track_id: str
    source: str
    title: str
    artist: str
    album: Optional[str] = None
    duration: int
    cover_url: Optional[str] = None
    preview_url: Optional[str] = None
    yt_video_id: Optional[str] = None

class TrackCreate(TrackBase):
    pass

class PlaylistTrackResponse(TrackBase):
    id: int
    playlist_id: int
    added_at: datetime

    class Config:
        from_attributes = True

class FavoriteTrackResponse(TrackBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class HistoryTrackResponse(TrackBase):
    id: int
    user_id: int
    played_at: datetime

    class Config:
        from_attributes = True

# Playlist Schemas
class PlaylistCreate(BaseModel):
    name: str
    description: Optional[str] = None
    cover_url: Optional[str] = None

class PlaylistResponse(BaseModel):
    id: int
    user_id: int
    name: str
    description: Optional[str] = None
    cover_url: Optional[str] = None
    created_at: datetime
    tracks: List[PlaylistTrackResponse] = []

    class Config:
        from_attributes = True

# Lyrics Schema
class LyricsResponse(BaseModel):
    lyrics: str
