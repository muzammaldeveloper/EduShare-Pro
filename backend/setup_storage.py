import os
import sys
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_KEY")

if not url or not key:
    print("Missing SUPABASE_URL or SUPABASE_KEY")
    sys.exit(1)

supabase: Client = create_client(url, key)

def setup():
    buckets = supabase.storage.list_buckets()
    bucket_names = [b.name for b in buckets]
    
    if "materials" not in bucket_names:
        print("Bucket 'materials' not found. Creating it now...")
        try:
            # Create a public bucket
            supabase.storage.create_bucket("materials", options={"public": True})
            print("Bucket 'materials' created successfully!")
        except Exception as e:
            print(f"Failed to create bucket: {e}")
    else:
        print("Bucket 'materials' already exists.")
        # Ensure it is public
        try:
            supabase.storage.update_bucket("materials", options={"public": True})
            print("Bucket updated to be public.")
        except Exception as e:
            pass

if __name__ == "__main__":
    setup()
