from fastapi import FastAPI
from pydantic import BaseModel
import base64
import numpy as np
import cv2

from services.face_service import process_face

app = FastAPI()

class ImageData(BaseModel):
    image: str


@app.post("/mark-attendance")
def mark_attendance(data: ImageData):
    # decode image
    image_bytes = base64.b64decode(data.image.split(",")[1])
    np_arr = np.frombuffer(image_bytes, np.uint8)
    frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    # run AI model
    name = process_face(frame)

    return {
        "name": name,
        "status": "Present" if name not in ["Unknown", "No Face"] else "Failed"
    }