"""
Face Recognition Module
Initializes on startup and provides face recognition from images.
"""

import cv2
import os
import json
import numpy as np
from insightface.app import FaceAnalysis
from sklearn.metrics.pairwise import cosine_similarity

# Configuration
FACE_DB = "face_db.npz"
USER_DB = "db.json"
THRESHOLD = 0.48


class FaceRecognizer:
    def __init__(self, db_path=None, threshold=THRESHOLD):
        """
        Initialize the face recognizer.
        Loads the model and face database immediately.
        
        Args:
            db_path: Path to directory containing face_db.npz and db.json
                    If None, uses current directory
            threshold: Recognition threshold (default: 0.48)
        """
        print("Initializing FaceRecognizer...")
        
        # Set database path
        if db_path is None:
            self.db_path = os.path.dirname(os.path.abspath(__file__))
        else:
            self.db_path = os.path.abspath(db_path)
        
        self.face_db_file = os.path.join(self.db_path, FACE_DB)
        self.user_db_file = os.path.join(self.db_path, USER_DB)
        
        print(f"Database path: {self.db_path}")
        
        # Initialize InsightFace model
        print("Loading InsightFace model...")
        self.app = FaceAnalysis(providers=['CPUExecutionProvider'])
        self.app.prepare(ctx_id=0)
        print("✓ Model loaded")
        
        # Load face database
        self.database = {}
        self.userdb = {}
        self.threshold = threshold
        
        self._load_databases()
        
        print(f"✓ FaceRecognizer initialized with {len(self.database)} faces")
        print("=" * 60)
    
    def _load_databases(self):
        """Load face embeddings and user database."""
        if os.path.exists(self.face_db_file):
            print(f"Loading face database from {self.face_db_file}...")
            d = np.load(self.face_db_file, allow_pickle=True)
            for i, k in enumerate(d["keys"]):
                self.database[k] = {"embedding": d["embs"][i]}
            print(f"✓ Loaded {len(self.database)} face embeddings")
        else:
            print(f"Warning: Face database '{self.face_db_file}' not found. Please train the model first.")
        
        if os.path.exists(self.user_db_file):
            print(f"Loading user database from {self.user_db_file}...")
            self.userdb = json.load(open(self.user_db_file))
            print(f"✓ Loaded {len(self.userdb)} user records")
        else:
            print(f"Warning: User database '{self.user_db_file}' not found.")
    
    def reload_database(self):
        """Reload the face database (useful after retraining)."""
        print("Reloading databases...")
        self.database = {}
        self.userdb = {}
        self._load_databases()
        print("✓ Databases reloaded")
    
    def set_threshold(self, threshold):
        """
        Set the recognition threshold.
        
        Args:
            threshold: Float value (0-1). Higher = stricter matching
        """
        self.threshold = threshold
        print(f"Recognition threshold set to {threshold}")
    
    def _recognize_embedding(self, embedding):
        """
        Match an embedding against the database.
        
        Args:
            embedding: Face embedding array
        
        Returns:
            Tuple (user_id, confidence_score)
        """
        if not self.database:
            return None, 0.0
        
        best_match = None
        best_score = 0.0
        
        for uid, data in self.database.items():
            score = cosine_similarity([embedding], [data["embedding"]])[0][0]
            if score > best_score:
                best_score = score
                best_match = uid
        
        if best_score > self.threshold:
            return best_match, float(best_score)
        
        return None, float(best_score)
    
    def recognize_from_image(self, image, preprocess=True):
        """
        Recognize face(s) from an image.
        
        Args:
            image: Image as numpy array (BGR format from cv2.imread)
            preprocess: Apply preprocessing for better live video recognition
        
        Returns:
            List of dict with keys:
            - user_id: User ID if recognized, None if unknown
            - confidence: Confidence score (0-1)
            - user_data: User information dict if recognized
            - bbox: Bounding box coordinates [x1, y1, x2, y2]
        """
        if image is None:
            return {"error": "Invalid image"}
        
        # Preprocess for better recognition (especially for live video)
        if preprocess:
            image = self._preprocess_frame(image)
        
        # Detect faces
        faces = self.app.get(image)
        
        if not faces:
            return {"error": "No face detected", "faces": []}
        
        results = []
        
        for face in faces:
            embedding = face.embedding
            bbox = face.bbox.astype(int).tolist()
            
            # Recognize face
            user_id, confidence = self._recognize_embedding(embedding)
            
            result = {
                "user_id": user_id,
                "confidence": confidence,
                "bbox": bbox,
                "user_data": None
            }
            
            # Add user data if recognized
            if user_id and user_id in self.userdb:
                result["user_data"] = self.userdb[user_id]
            
            results.append(result)
        
        return {
            "success": True,
            "face_count": len(results),
            "faces": results
        }
    
    def recognize_from_path(self, image_path):
        """
        Recognize face(s) from an image file.
        
        Args:
            image_path: Path to image file
        
        Returns:
            Recognition results dict
        """
        if not os.path.exists(image_path):
            return {"error": f"Image file not found: {image_path}"}
        
        image = cv2.imread(image_path)
        
        if image is None:
            return {"error": f"Failed to load image: {image_path}"}
        
        return self.recognize_from_image(image)
    
    def recognize_from_frame(self, frame):
        """
        Alias for recognize_from_image for video frame processing.
        
        Args:
            frame: Video frame as numpy array
        
        Returns:
            Recognition results dict
        """
        return self.recognize_from_image(frame)
    
    def get_user_info(self, user_id):
        """
        Get user information by user ID.
        
        Args:
            user_id: User ID
        
        Returns:
            User data dict or None if not found
        """
        return self.userdb.get(user_id)
    
    def list_all_users(self):
        """
        Get list of all registered users.
        
        Returns:
            List of user IDs
        """
        return list(self.userdb.keys())
    
    def _preprocess_frame(self, frame):
        """
        Preprocess frame for better recognition in live video.
        
        Applies:
        - Contrast enhancement
        - Sharpening
        - Noise reduction
        
        Args:
            frame: Input frame (BGR)
        
        Returns:
            Preprocessed frame
        """
        # Convert to LAB color space for better contrast adjustment
        lab = cv2.cvtColor(frame, cv2.COLOR_BGR2LAB)
        l, a, b = cv2.split(lab)
        
        # Apply CLAHE (Contrast Limited Adaptive Histogram Equalization)
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        l = clahe.apply(l)
        
        # Merge channels
        lab = cv2.merge([l, a, b])
        enhanced = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
        
        # Slight sharpening
        kernel = np.array([[-1, -1, -1],
                          [-1,  9, -1],
                          [-1, -1, -1]])
        sharpened = cv2.filter2D(enhanced, -1, kernel)
        
        # Blend original and sharpened (70% sharp, 30% original)
        result = cv2.addWeighted(sharpened, 0.7, enhanced, 0.3, 0)
        
        return result
    
    def get_stats(self):
        """
        Get statistics about the face database.
        
        Returns:
            Dict with database statistics
        """
        return {
            "total_faces": len(self.database),
            "total_users": len(self.userdb),
            "threshold": self.threshold,
            "database_file": self.face_db_file,
            "user_db_file": self.user_db_file,
            "db_path": self.db_path
        }


def main():
    """Demo usage of FaceRecognizer."""
    import sys
    
    # Initialize recognizer
    # If running from another directory, specify db_path
    if len(sys.argv) > 1:
        db_path = sys.argv[1]
        recognizer = FaceRecognizer(db_path=db_path)
    else:
        # Use current directory (default when run from NewFaceDB folder)
        recognizer = FaceRecognizer()
    
    print("\n" + "=" * 60)
    print("FaceRecognizer Demo")
    print("=" * 60)
    
    # Print stats
    stats = recognizer.get_stats()
    print(f"\nDatabase Stats:")
    print(f"  Total faces: {stats['total_faces']}")
    print(f"  Total users: {stats['total_users']}")
    print(f"  Threshold: {stats['threshold']}")
    
    # Example: Recognize from a test image
    print("\nTo recognize a face from an image:")
    print("  result = recognizer.recognize_from_path('path/to/image.jpg')")
    print("\nTo recognize from a numpy array (cv2 image):")
    print("  result = recognizer.recognize_from_image(image_array)")
    
    print("\nExample result format:")
    print("""{
    "success": True,
    "face_count": 1,
    "faces": [
        {
            "user_id": "abc123",
            "confidence": 0.87,
            "bbox": [100, 50, 300, 250],
            "user_data": {
                "fullName": "John Doe",
                "type": "college",
                ...
            }
        }
    ]
}""")
    
    print("\n" + "=" * 60)


if __name__ == "__main__":
    main()
