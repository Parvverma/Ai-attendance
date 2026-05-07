import sys
import os

# Add ai_model path
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../ai_model"))
sys.path.append(BASE_DIR)

from recognizer import FaceRecognizer

# Create ONE global instance (IMPORTANT)
recognizer = FaceRecognizer()


def process_face(image):
    result = recognizer.recognize_from_image(image)

    # Handle errors
    if "error" in result:
        return "Unknown"

    # If no faces
    if result["face_count"] == 0:
        return "No Face"

    # Take first face
    face = result["faces"][0]

    user_id = face["user_id"]
    confidence = face["confidence"]

    if user_id is None:
        return "Unknown"

    return user_id  # or return full data if needed