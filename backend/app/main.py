from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse, StreamingResponse
import os
import re

from .core.database import engine, Base
from .routes import auth, tracks, artists, albums, playlists, likes

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Spotify Mini API",
    description="A music streaming API similar to Spotify",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(tracks.router, prefix="/api")
app.include_router(artists.router, prefix="/api")
app.include_router(albums.router, prefix="/api")
app.include_router(playlists.router, prefix="/api")
app.include_router(likes.router, prefix="/api")

def get_assets_dir():
    file_based = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "assets"))
    if os.path.exists(file_based):
        return file_based
    cwd_based = os.path.abspath(os.path.join(os.getcwd(), "assets"))
    if os.path.exists(cwd_based):
        return cwd_based
    return file_based

ASSETS_DIR = get_assets_dir()
AUDIO_DIR = os.path.join(ASSETS_DIR, "audio")
IMAGES_DIR = os.path.join(ASSETS_DIR, "images")

def validate_audio_filename(filename: str) -> str:
    if not re.match(r'^[\w\-\.]+\.(mp3|wav|ogg|m4a)$', filename, re.IGNORECASE):
        raise HTTPException(status_code=400, detail="Invalid filename format")
    
    if '..' in filename or '/' in filename or '\\' in filename:
        raise HTTPException(status_code=400, detail="Invalid filename")
    
    file_path = os.path.abspath(os.path.join(AUDIO_DIR, filename))
    audio_dir_abs = os.path.abspath(AUDIO_DIR)
    
    if not file_path.startswith(audio_dir_abs):
        raise HTTPException(status_code=400, detail="Invalid file path")
    
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Audio file not found")
    
    return file_path

def validate_image_path(category: str, filename: str) -> str:
    if category not in ['artists', 'albums']:
        raise HTTPException(status_code=400, detail="Invalid image category")
    
    if not re.match(r'^[\w\-\.]+\.(png|jpg|jpeg|webp|gif)$', filename, re.IGNORECASE):
        raise HTTPException(status_code=400, detail="Invalid filename format")
    
    if '..' in filename or '/' in filename or '\\' in filename:
        raise HTTPException(status_code=400, detail="Invalid filename")
    
    file_path = os.path.abspath(os.path.join(IMAGES_DIR, category, filename))
    images_dir_abs = os.path.abspath(IMAGES_DIR)
    
    if not file_path.startswith(images_dir_abs):
        raise HTTPException(status_code=400, detail="Invalid file path")
    
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="Image not found")
    
    return file_path

@app.get("/api/audio/{filename}")
async def get_audio(filename: str):
    file_path = validate_audio_filename(filename)
    return FileResponse(file_path, media_type="audio/mpeg")

@app.get("/api/audio/stream/{filename}")
async def stream_audio(filename: str):
    file_path = validate_audio_filename(filename)
    
    def iterfile():
        with open(file_path, "rb") as f:
            while chunk := f.read(1024 * 64):
                yield chunk
    
    return StreamingResponse(iterfile(), media_type="audio/mpeg")

@app.get("/api/images/{category}/{filename}")
async def get_image(category: str, filename: str):
    file_path = validate_image_path(category, filename)
    media_type = "image/png" if filename.endswith('.png') else "image/jpeg"
    return FileResponse(file_path, media_type=media_type)

@app.get("/api/health")
def health_check():
    return {"status": "healthy"}
