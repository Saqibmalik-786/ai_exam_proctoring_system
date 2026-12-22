import time
import cv2
import torch
from ultralytics import YOLO

# 1. Model Load Karein
model = YOLO("models/best.pt")

print("\n=== 1. MODEL METADATA (SAVED IN best.pt) ===")
ckpt = torch.load("models/best.pt", map_location="cpu", weights_only=False)
print(f"Architecture  : YOLOv8s")
print(f"Classes       : {model.names}")
print(f"Trained Epochs: {ckpt.get('epoch', 'N/A')}")
if 'train_metrics' in ckpt and ckpt['train_metrics']:
    print(f"Saved Metrics : {ckpt['train_metrics']}")

# 2. Live Webcam Benchmark (30 Frames Test)
print("\n=== 2. LIVE REAL-TIME ACCURACY & SPEED TEST ===")
print("Camera ke samne mobile phone rakhein (30 frames test ho rahe hain)...")

cap = cv2.VideoCapture(0)
confidences = []
times = []

for i in range(30):
    ret, frame = cap.read()
    if not ret:
        break
    t0 = time.time()
    results = model(frame, conf=0.25, verbose=False)
    times.append(time.time() - t0)

    for box in results[0].boxes:
        confidences.append(float(box.conf[0]) * 100)

cap.release()

avg_fps = 1.0 / (sum(times) / len(times)) if times else 0
avg_conf = sum(confidences) / len(confidences) if confidences else 0

print(f"Frames Tested       : {len(times)}")
print(f"Inference Speed     : {avg_fps:.1f} FPS")
print(f"Phones Detected     : {len(confidences)} detections")
print(f"Avg Confidence Score: {avg_conf:.2f}%")
print("=============================================\n")