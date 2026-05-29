from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List, Optional
import jwt
import os
import requests
import yt_dlp
import pymysql

import models
import schemas
import security
from database import get_db, engine, DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME

# Try to create the database if it does not exist upon startup
try:
    conn = pymysql.connect(
        host=DB_HOST, 
        port=int(DB_PORT), 
        user=DB_USER, 
        password=DB_PASSWORD
    )
    with conn.cursor() as cursor:
        cursor.execute(f"CREATE DATABASE IF NOT EXISTS {DB_NAME}")
    conn.commit()
    conn.close()
    print(f"Verified/created database '{DB_NAME}' successfully.")
except Exception as e:
    print(f"Database creation notice: {e}")

# Ensure all database tables exist on startup
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Personal Music Streaming API",
    description="Backend API for personal music streaming integrated with Deezer, iTunes, yt-dlp, and Lyrics.ovh",
    version="1.0.0"
)

# Configure CORS to allow React development server
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security_scheme = HTTPBearer(auto_error=False)

def get_current_user(
    db: Session = Depends(get_db), 
    auth: HTTPAuthorizationCredentials = Depends(security_scheme)
):
    if not auth:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, 
            detail="Not authenticated. Please log in."
        )
    token = auth.credentials
    try:
        payload = jwt.decode(token, security.SECRET_KEY, algorithms=[security.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED, 
                detail="Could not validate credentials."
            )
    except jwt.PyJWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, 
            detail="Token has expired or is invalid."
        )
        
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, 
            detail="User account not found."
        )
    return user

# --- AUTH ENDPOINTS ---

@app.post("/api/auth/register", response_model=schemas.UserResponse, status_code=201)
def register_user(user_data: schemas.UserRegister, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="An account with this email address already exists."
        )
        
    try:
        hashed_password = security.get_password_hash(user_data.password)
        db_user = models.User(
            username=user_data.username,
            email=user_data.email,
            password_hash=hashed_password
        )
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return db_user
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, 
            detail=f"Registration failed: {str(e)}"
        )

@app.post("/api/auth/login", response_model=schemas.TokenResponse)
def login_user(login_data: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == login_data.email).first()
    if not user or not security.verify_password(login_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Incorrect email address or password."
        )
        
    access_token = security.create_access_token(data={"sub": user.email})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

# --- UNIFIED SEARCH ENDPOINT ---

@app.get("/api/search")
def unified_search(q: str):
    if not q or q.strip() == "":
        return []

    tracks = []
    
    # 1. Search Deezer API
    try:
        deezer_url = f"https://api.deezer.com/search?q={q}"
        res = requests.get(deezer_url, timeout=3)
        if res.status_code == 200:
            data = res.json().get("data", [])
            for item in data[:15]:
                tracks.append({
                    "track_id": f"deezer_{item['id']}",
                    "source": "deezer",
                    "title": item.get("title", ""),
                    "artist": item.get("artist", {}).get("name", "Unknown Artist"),
                    "album": item.get("album", {}).get("title", ""),
                    "duration": int(item.get("duration", 0)),
                    "cover_url": item.get("album", {}).get("cover_medium", ""),
                    "preview_url": item.get("preview", ""),
                    "yt_video_id": None
                })
    except Exception as e:
        print(f"Deezer search error: {e}")

    # 2. Search iTunes Search API
    try:
        itunes_url = f"https://itunes.apple.com/search?term={q}&media=music&limit=15"
        res = requests.get(itunes_url, timeout=3)
        if res.status_code == 200:
            results = res.json().get("results", [])
            for item in results:
                # Deduplicate if similar tracks exist (optional, simple check)
                title = item.get("trackName", "")
                artist = item.get("artistName", "")
                
                # Check if already added from Deezer to keep search results concise
                already_exists = any(
                    t["title"].lower() == title.lower() and t["artist"].lower() == artist.lower()
                    for t in tracks
                )
                if not already_exists:
                    tracks.append({
                        "track_id": f"itunes_{item['trackId']}",
                        "source": "itunes",
                        "title": title,
                        "artist": artist,
                        "album": item.get("collectionName", ""),
                        "duration": int(item.get("trackTimeMillis", 0) / 1000),
                        "cover_url": item.get("artworkUrl100", "").replace("100x100bb.jpg", "400x400bb.jpg"),
                        "preview_url": item.get("previewUrl", ""),
                        "yt_video_id": None
                    })
    except Exception as e:
        print(f"iTunes search error: {e}")
        
    return tracks

# --- YOUTUBE SEARCH & STREAMING ENDPOINTS ---

@app.get("/api/search/youtube")
def search_youtube(q: str):
    if not q or q.strip() == "":
        return []
        
    try:
        ydl_opts = {
            'format': 'bestaudio',
            'quiet': True,
            'no_warnings': True,
            'extract_flat': True,
            'skip_download': True
        }
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            # Query up to 10 entries from YouTube Search
            info = ydl.extract_info(f"ytsearch10:{q}", download=False)
            entries = info.get('entries', [])
            
            tracks = []
            for entry in entries:
                if not entry:
                    continue
                tracks.append({
                    "track_id": f"youtube_{entry.get('id')}",
                    "source": "youtube",
                    "title": entry.get('title', 'Unknown Title'),
                    "artist": entry.get('uploader', 'Unknown Artist'),
                    "album": "YouTube Audio",
                    "duration": int(entry.get('duration', 0)) if entry.get('duration') else 0,
                    "cover_url": f"https://img.youtube.com/vi/{entry.get('id')}/hqdefault.jpg",
                    "preview_url": None,
                    "yt_video_id": entry.get('id')
                })
            return tracks
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"YouTube search failed: {str(e)}"
        )

@app.get("/api/resolve/youtube")
def resolve_youtube(title: str, artist: str):
    if not title or not artist:
        raise HTTPException(
            status_code=400, 
            detail="Missing title or artist parameters"
        )
        
    try:
        query = f"{artist} - {title} (Official Audio)"
        ydl_opts = {
            'format': 'bestaudio',
            'quiet': True,
            'no_warnings': True,
            'extract_flat': True,
            'skip_download': True
        }
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(f"ytsearch1:{query}", download=False)
            entries = info.get('entries', [])
            if entries and entries[0]:
                return {"video_id": entries[0]['id']}
            
            # Try a second fallback query without "Official Audio"
            fallback_query = f"{artist} {title}"
            info = ydl.extract_info(f"ytsearch1:{fallback_query}", download=False)
            entries = info.get('entries', [])
            if entries and entries[0]:
                return {"video_id": entries[0]['id']}
                
        raise HTTPException(status_code=404, detail="No matching YouTube video found.")
    except Exception as e:
        raise HTTPException(
            status_code=500, 
            detail=f"YouTube video resolution failed: {str(e)}"
        )

@app.get("/api/stream/audio")
def stream_audio(video_id: str):
    if not video_id:
        raise HTTPException(status_code=400, detail="Missing video_id parameter")
        
    try:
        # Extract direct stream URL
        ydl_opts = {
            'format': 'bestaudio/best',
            'quiet': True,
            'no_warnings': True,
            'nocheckcertificate': True
        }
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(f"https://www.youtube.com/watch?v={video_id}", download=False)
            stream_url = info.get('url')
            
        if not stream_url:
            raise HTTPException(status_code=404, detail="Failed to extract audio stream URL.")
            
        # Stream the audio back through the backend to prevent CORS issues
        headers = {
            "Accept-Ranges": "bytes",
            "Content-Type": "audio/mpeg"
        }
        
        # We proxy the stream using python requests
        def generate_chunks():
            # Standard request with stream=True
            response = requests.get(stream_url, stream=True, timeout=10)
            for chunk in response.iter_content(chunk_size=1024 * 64):
                if chunk:
                    yield chunk
                    
        return StreamingResponse(generate_chunks(), headers=headers)
        
    except Exception as e:
        raise HTTPException(
            status_code=500, 
            detail=f"Streaming audio failed: {str(e)}"
        )

# --- LYRICS ENDPOINT ---

@app.get("/api/lyrics")
def get_track_lyrics(title: str, artist: str):
    if not title or not artist:
        raise HTTPException(status_code=400, detail="Missing artist or title")
        
    try:
        url = f"https://api.lyrics.ovh/v1/{artist}/{title}"
        res = requests.get(url, timeout=3)
        if res.status_code == 200:
            lyrics_text = res.json().get("lyrics", "")
            if lyrics_text:
                return {"lyrics": lyrics_text}
        
        # Standard Clean Fallback if lyrics.ovh returns empty or errors
        return {"lyrics": f"Lyrics not found for '{title}' by '{artist}'.\nEnjoy the melody!"}
    except Exception:
        return {"lyrics": f"Lyrics are unavailable for '{title}' by '{artist}'.\nEnjoy the melody!"}

# --- PLAYLIST CRUD ENDPOINTS ---

@app.get("/api/playlists", response_model=List[schemas.PlaylistResponse])
def get_user_playlists(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Playlist).filter(models.Playlist.user_id == current_user.id).order_by(models.Playlist.created_at.desc()).all()

@app.post("/api/playlists", response_model=schemas.PlaylistResponse, status_code=201)
def create_playlist(playlist_data: schemas.PlaylistCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    try:
        cover = playlist_data.cover_url
        if not cover or cover.strip() == "":
            cover = "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80"
            
        db_playlist = models.Playlist(
            user_id=current_user.id,
            name=playlist_data.name,
            description=playlist_data.description,
            cover_url=cover
        )
        db.add(db_playlist)
        db.commit()
        db.refresh(db_playlist)
        return db_playlist
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to create playlist: {str(e)}")

@app.delete("/api/playlists/{playlist_id}")
def delete_playlist(playlist_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_playlist = db.query(models.Playlist).filter(
        models.Playlist.id == playlist_id,
        models.Playlist.user_id == current_user.id
    ).first()
    
    if not db_playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
        
    try:
        db.delete(db_playlist)
        db.commit()
        return {"status": "success", "message": "Playlist deleted successfully"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to delete playlist: {str(e)}")

@app.post("/api/playlists/{playlist_id}/tracks", response_model=schemas.PlaylistTrackResponse)
def add_track_to_playlist(playlist_id: int, track_data: schemas.TrackCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    playlist = db.query(models.Playlist).filter(
        models.Playlist.id == playlist_id,
        models.Playlist.user_id == current_user.id
    ).first()
    
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
        
    # Check if song already exists in playlist to avoid duplicates
    existing_track = db.query(models.PlaylistTrack).filter(
        models.PlaylistTrack.playlist_id == playlist_id,
        models.PlaylistTrack.track_id == track_data.track_id
    ).first()
    if existing_track:
        return existing_track
        
    try:
        db_track = models.PlaylistTrack(
            playlist_id=playlist_id,
            track_id=track_data.track_id,
            source=track_data.source,
            title=track_data.title,
            artist=track_data.artist,
            album=track_data.album,
            duration=track_data.duration,
            cover_url=track_data.cover_url,
            preview_url=track_data.preview_url,
            yt_video_id=track_data.yt_video_id
        )
        db.add(db_track)
        
        # If playlist cover is default or empty, dynamically update it to this track's cover!
        if playlist.cover_url == "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&q=80" and track_data.cover_url:
            playlist.cover_url = track_data.cover_url
            
        db.commit()
        db.refresh(db_track)
        return db_track
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to add track: {str(e)}")

@app.delete("/api/playlists/{playlist_id}/tracks/{track_id}")
def remove_track_from_playlist(playlist_id: int, track_id: str, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    playlist = db.query(models.Playlist).filter(
        models.Playlist.id == playlist_id,
        models.Playlist.user_id == current_user.id
    ).first()
    
    if not playlist:
        raise HTTPException(status_code=404, detail="Playlist not found")
        
    db_track = db.query(models.PlaylistTrack).filter(
        models.PlaylistTrack.playlist_id == playlist_id,
        models.PlaylistTrack.track_id == track_id
    ).first()
    
    if not db_track:
        raise HTTPException(status_code=404, detail="Track not found in this playlist")
        
    try:
        db.delete(db_track)
        db.commit()
        return {"status": "success", "message": "Track removed from playlist"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to remove track: {str(e)}")

# --- FAVORITES / LIKED SONGS ENDPOINTS ---

@app.get("/api/favorites", response_model=List[schemas.FavoriteTrackResponse])
def get_user_favorites(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.FavoriteTrack).filter(models.FavoriteTrack.user_id == current_user.id).order_by(models.FavoriteTrack.created_at.desc()).all()

@app.post("/api/favorites", response_model=schemas.FavoriteTrackResponse)
def add_to_favorites(track_data: schemas.TrackCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    # Check if already liked
    existing_like = db.query(models.FavoriteTrack).filter(
        models.FavoriteTrack.user_id == current_user.id,
        models.FavoriteTrack.track_id == track_data.track_id
    ).first()
    if existing_like:
        return existing_like
        
    try:
        db_like = models.FavoriteTrack(
            user_id=current_user.id,
            track_id=track_data.track_id,
            source=track_data.source,
            title=track_data.title,
            artist=track_data.artist,
            album=track_data.album,
            duration=track_data.duration,
            cover_url=track_data.cover_url,
            preview_url=track_data.preview_url,
            yt_video_id=track_data.yt_video_id
        )
        db.add(db_like)
        db.commit()
        db.refresh(db_like)
        return db_like
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to like track: {str(e)}")

@app.delete("/api/favorites/{track_id}")
def remove_from_favorites(track_id: str, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    db_like = db.query(models.FavoriteTrack).filter(
        models.FavoriteTrack.user_id == current_user.id,
        models.FavoriteTrack.track_id == track_id
    ).first()
    
    if not db_like:
        raise HTTPException(status_code=404, detail="Track is not favorited")
        
    try:
        db.delete(db_like)
        db.commit()
        return {"status": "success", "message": "Track removed from favorites"}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to unlike track: {str(e)}")

# --- PLAYBACK HISTORY ENDPOINTS ---

@app.get("/api/history", response_model=List[schemas.HistoryTrackResponse])
def get_user_history(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    # Return last 30 played songs
    return db.query(models.HistoryTrack).filter(
        models.HistoryTrack.user_id == current_user.id
    ).order_by(models.HistoryTrack.played_at.desc()).limit(30).all()

@app.post("/api/history", response_model=schemas.HistoryTrackResponse)
def add_to_history(track_data: schemas.TrackCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    try:
        db_history = models.HistoryTrack(
            user_id=current_user.id,
            track_id=track_data.track_id,
            source=track_data.source,
            title=track_data.title,
            artist=track_data.artist,
            album=track_data.album,
            duration=track_data.duration,
            cover_url=track_data.cover_url,
            preview_url=track_data.preview_url,
            yt_video_id=track_data.yt_video_id
        )
        db.add(db_history)
        
        # Keep history database tidy: delete records beyond the last 100 for this user
        count = db.query(models.HistoryTrack).filter(models.HistoryTrack.user_id == current_user.id).count()
        if count > 100:
            # Fetch oldest history item and delete it
            oldest = db.query(models.HistoryTrack).filter(
                models.HistoryTrack.user_id == current_user.id
            ).order_by(models.HistoryTrack.played_at.asc()).first()
            if oldest:
                db.delete(oldest)
                
        db.commit()
        db.refresh(db_history)
        return db_history
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to log history: {str(e)}")
