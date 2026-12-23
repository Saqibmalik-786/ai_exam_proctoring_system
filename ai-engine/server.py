import cv2
import numpy as np
import uvicorn
from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO

app = FastAPI(title="AI Exam Proctoring Engine")

# React frontend (localhost:5173) ko API access allow karein
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Dono models load karein
custom_model = YOLO("models/best.pt")
general_model = YOLO("yolov8s.pt")

def compute_iou(boxA, boxB):
    xA = max(boxA[0], boxB[0])
    yA = max(boxA[1], boxB[1])
    xB = min(boxA[2], boxB[2])
    yB = min(boxA[3], boxB[3])
    interArea = max(0, xB - xA) * max(0, yB - yA)
    if interArea == 0:
        return 0.0
    boxAArea = (boxA[2] - boxA[0]) * (boxA[3] - boxA[1])
    boxBArea = (boxB[2] - boxB[0]) * (boxB[3] - boxB[1])
    return interArea / float(boxAArea + boxBArea - interArea)

@app.get("/")
def health_check():
    return {"status": "online", "engine": "YOLOv8 Dual-Model Proctoring"}

@app.post("/detect")
async def detect_phones(file: UploadFile = File(...)):
    contents = await file.read()
    nparr = np.frombuffer(contents, np.uint8)
    frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if frame is None:
        return {"detected": False, "count": 0, "boxes": []}

    raw_boxes = []

    # 1. Custom Model (Exam-hall / Wide-angle phones)
    res_custom = custom_model(frame, imgsz=416, conf=0.22, verbose=False)
    for box in res_custom[0].boxes:
        x1, y1, x2, y2 = box.xyxy[0].cpu().numpy().tolist()
        conf = float(box.conf[0])
        raw_boxes.append({"x1": int(x1), "y1": int(y1), "x2": int(x2), "y2": int(y2), "conf": round(conf, 2)})

    # 2. General Model (Close-up / Multi-angle phones, Class 67 = cell phone)
    res_gen = general_model(frame, classes=[67], imgsz=416, conf=0.28, verbose=False)
    for box in res_gen[0].boxes:
        x1, y1, x2, y2 = box.xyxy[0].cpu().numpy().tolist()
        conf = float(box.conf[0])
        raw_boxes.append({"x1": int(x1), "y1": int(y1), "x2": int(x2), "y2": int(y2), "conf": round(conf, 2)})

    # 3. Non-Maximum Suppression (NMS): Duplicate overlapping boxes ko merge karein taaki 3-4 alag phones cleanly count hon
    raw_boxes.sort(key=lambda b: b["conf"], reverse=True)
    final_boxes = []
    for box in raw_boxes:
        b_coords = [box["x1"], box["y1"], box["x2"], box["y2"]]
        if all(compute_iou(b_coords, [fb["x1"], fb["y1"], fb["x2"], fb["y2"]]) < 0.45 for fb in final_boxes):
            final_boxes.append(box)

    return {
        "detected": len(final_boxes) > 0,
        "count": len(final_boxes),
        "boxes": final_boxes
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)