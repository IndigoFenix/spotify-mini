import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.app.core.database import SessionLocal, engine, Base
from backend.app.models.models import Artist, Album, Track

def seed_database():
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    try:
        existing_artists = db.query(Artist).count()
        if existing_artists > 0:
            print("Database already seeded. Skipping...")
            return
        
        seed_file = os.path.join(os.path.dirname(__file__), "seed_data.json")
        with open(seed_file, "r") as f:
            data = json.load(f)
        
        print("Seeding artists...")
        for artist_data in data["artists"]:
            artist = Artist(
                id=artist_data["id"],
                name=artist_data["name"],
                bio=artist_data.get("bio"),
                image_url=artist_data.get("image_url"),
                monthly_listeners=artist_data.get("monthly_listeners", 0)
            )
            db.add(artist)
        db.commit()
        
        print("Seeding albums...")
        for album_data in data["albums"]:
            album = Album(
                id=album_data["id"],
                title=album_data["title"],
                artist_id=album_data["artist_id"],
                release_year=album_data.get("release_year"),
                cover_url=album_data.get("cover_url")
            )
            db.add(album)
        db.commit()
        
        print("Seeding tracks...")
        for track_data in data["tracks"]:
            track = Track(
                id=track_data["id"],
                title=track_data["title"],
                artist_id=track_data["artist_id"],
                album_id=track_data.get("album_id"),
                duration_seconds=track_data["duration_seconds"],
                audio_url=track_data.get("audio_url"),
                play_count=0
            )
            db.add(track)
        db.commit()
        
        print(f"Seeded {len(data['artists'])} artists, {len(data['albums'])} albums, {len(data['tracks'])} tracks")
        
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
