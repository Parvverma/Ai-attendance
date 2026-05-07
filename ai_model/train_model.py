"""
Face Database Training Module
Trains face embeddings from images in the faces directory.
"""

import gc
import cv2
import os
import json
import numpy as np
import uuid
from insightface.app import FaceAnalysis

# Configuration
FACES_DIR = "faces"
BIGDATA = "bigdata.json"
FACE_DB = "face_db.npz"
USER_DB = "db.json"

class FaceTrainer:
    def __init__(self):
        """Initialize the face trainer with InsightFace model."""
        print("Initializing FaceAnalysis model...")
        self.app = FaceAnalysis(providers=['CPUExecutionProvider'])
        self.app.prepare(ctx_id=0)
        
        # Load existing student data
        if os.path.exists(BIGDATA):
            self.students = json.load(open(BIGDATA))
        else:
            self.students = {}
        
        self.database = {}
        self.userdb = {}
        self.trained_files = set()
        
        # Load existing databases
        self._load_existing_data()
        
        print("Trainer initialized successfully!")
    
    def _load_existing_data(self):
        """Load existing face database and user database."""
        if os.path.exists(FACE_DB):
            print(f"Loading existing face database from {FACE_DB}...")
            d = np.load(FACE_DB, allow_pickle=True)
            for i, k in enumerate(d["keys"]):
                self.database[k] = {"embedding": d["embs"][i]}
            self.trained_files = set(d["files"])
            print(f"Loaded {len(self.database)} existing faces.")
        
        if os.path.exists(USER_DB):
            print(f"Loading existing user database from {USER_DB}...")
            self.userdb = json.load(open(USER_DB))
            print(f"Loaded {len(self.userdb)} user records.")
    
    def save_all(self):
        """Save both face embeddings and user database."""
        print("Saving databases...")
        np.savez(FACE_DB,
            keys=np.array(list(self.database.keys())),
            embs=np.array([v["embedding"] for v in self.database.values()]),
            files=np.array(list(self.trained_files))
        )
        json.dump(self.userdb, open(USER_DB, "w"), indent=2)
        print("Databases saved successfully!")
    
    def train_from_directory(self, skip_existing=True):
        """
        Train face embeddings from all images in the faces directory.
        
        Args:
            skip_existing: If True, skip files that are already trained
        """
        if not os.path.exists(FACES_DIR):
            print(f"Error: Directory '{FACES_DIR}' not found!")
            return
        
        files = [f for f in os.listdir(FACES_DIR) if f.lower().endswith((".jpg", ".jpeg", ".png"))]
        total = len(files)
        count = 0
        
        print(f"\n{'='*50}")
        print(f"Starting training for {total} images...")
        print(f"{'='*50}\n")
        
        for file in files:
            count += 1
            
            if skip_existing and file in self.trained_files:
                print(f"[{count}/{total}] skipped (already trained): {file}")
                continue
            
            print(f"[{count}/{total}] processing: {file}")
            
            path = os.path.join(FACES_DIR, file)
            img = cv2.imread(path)
            
            if img is None:
                print("   ❌ load failed")
                continue
            
            # Resize to reduce RAM usage
            img = cv2.resize(img, (640, 480))
            
            # Detect faces
            faces = self.app.get(img)
            
            if not faces:
                print("   ❌ no face detected")
                continue
            
            # Use the first detected face
            emb = faces[0].embedding
            uid = os.path.splitext(file)[0]
            
            # Store embedding
            self.database[uid] = {"embedding": emb}
            
            # Create user profile
            if uid in self.students:
                self.userdb[uid] = self.students[uid].copy()
                self.userdb[uid]["type"] = "college"
            else:
                self.userdb[uid] = {
                    "internal_id": uid,
                    "type": "manual",
                    "fullName": uid
                }
            
            self.trained_files.add(file)
            
            # Save after each successful training
            self.save_all()
            
            # Clean up memory
            del img, faces, emb
            gc.collect()
            
            print("   ✅ saved")
        
        print(f"\n{'='*50}")
        print("Training finished!")
        print(f"Total faces in database: {len(self.database)}")
        print(f"{'='*50}\n")
    
    def add_face_with_data(self, image_path, user_data_dict):
        """
        Add a single face with user data in the format: {uuid: {user_info}}.
        
        Args:
            image_path: Path to the image file
            user_data_dict: Dictionary with format {"uuid": {"name": "...", ...}}
        
        Returns:
            Tuple (success, message, user_id)
        
        Example:
            trainer.add_face_with_data("photo.jpg", {
                "abc123": {"name": "Ansh", "role": "developer", "age": 25}
            })
        """
        if not isinstance(user_data_dict, dict) or len(user_data_dict) != 1:
            return False, "user_data_dict must contain exactly one UUID key", None
        
        user_id = list(user_data_dict.keys())[0]
        user_info = user_data_dict[user_id]
        
        return self.add_single_face(image_path, user_id, user_info)
    
    def add_single_face(self, image_path, user_id=None, user_info=None):
        """
        Add a single face to the database.
        
        Args:
            image_path: Path to the image file
            user_id: Optional user ID (generated if not provided)
            user_info: Optional dictionary with user information
        
        Returns:
            Tuple (success, message, user_id)
        """
        if not os.path.exists(image_path):
            return False, f"Image not found: {image_path}", None
        
        img = cv2.imread(image_path)
        if img is None:
            return False, "Failed to load image", None
        
        img = cv2.resize(img, (640, 480))
        faces = self.app.get(img)
        
        if not faces:
            return False, "No face detected in image", None
        
        emb = faces[0].embedding
        
        # Generate user ID if not provided
        if user_id is None:
            user_id = str(uuid.uuid4())[:8]
        
        # Store embedding
        self.database[user_id] = {"embedding": emb}
        
        # Store user info
        if user_info is None:
            user_info = {
                "internal_id": user_id,
                "type": "manual",
                "fullName": user_id
            }
        else:
            user_info["internal_id"] = user_id
        
        self.userdb[user_id] = user_info
        self.trained_files.add(os.path.basename(image_path))
        
        # Save
        self.save_all()
        
        # Clean up
        del img, faces, emb
        gc.collect()
        
        return True, f"Face added successfully with ID: {user_id}", user_id


def main():
    """
    Main training function.
    
    Usage:
        python train_model.py                              # Batch train from faces folder
        python train_model.py image.jpg '{"uuid": {...}}'  # Add single face with user data
    """
    import sys
    
    trainer = FaceTrainer()
    
    # Check if command-line arguments provided for single face training
    if len(sys.argv) >= 3:
        image_path = sys.argv[1]
        user_data_json = sys.argv[2]
        
        try:
            # Parse user data JSON
            user_data_dict = json.loads(user_data_json)
            
            # Extract UUID and user info
            # Format: {"unique_uuid": {"name": "ansh", "role": "...", ...}}
            if len(user_data_dict) != 1:
                print("Error: User data should contain exactly one UUID key")
                print("Format: '{\"uuid\": {\"name\": \"...\", ...}}'")
                return
            
            user_id = list(user_data_dict.keys())[0]
            user_info = user_data_dict[user_id]
            
            print(f"\n{'='*50}")
            print(f"Adding single face:")
            print(f"  Image: {image_path}")
            print(f"  User ID: {user_id}")
            print(f"  User Info: {user_info}")
            print(f"{'='*50}\n")
            
            success, message, uid = trainer.add_single_face(image_path, user_id, user_info)
            
            if success:
                print(f"✅ {message}")
            else:
                print(f"❌ {message}")
        
        except json.JSONDecodeError as e:
            print(f"Error parsing JSON: {e}")
            print("Format: python train_model.py image.jpg '{\"uuid\": {\"name\": \"...\"}}'")
        except Exception as e:
            print(f"Error: {e}")
    
    else:
        # Batch training from faces directory
        trainer.train_from_directory(skip_existing=True)


if __name__ == "__main__":
    main()
