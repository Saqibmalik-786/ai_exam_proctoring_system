import time
import cv2
from ultralytics import YOLO

# 1. Dono models load karein
custom_model = YOLO("models/best.pt")
general_model = YOLO("yolov8s.pt")

cap = cv2.VideoCapture(0)
if not cap.isOpened():
    print("Error: Webcam open nahi ho raha!")
    exit()

# Live Accuracy & Performance Trackers
total_frames = 0
detected_frames = 0
all_confidences = []
prev_time = time.time()

# Asymmetric Hysteresis (4-frame confirm / 3-frame clear)
confirm_streak = 0
clear_streak = 0
CONFIRM_FRAMES = 4
CLEAR_FRAMES = 3
last_boxes = []

print("Live Accuracy HUD shuru... Band karne ke liye 'q' dabayein.")

while True:
    ret, frame = cap.read()
    if not ret:
        break

    frame = cv2.flip(frame, 1)
    total_frames += 1

    # FPS Calculate karein
    curr_time = time.time()
    fps = 1.0 / (curr_time - prev_time) if (curr_time - prev_time) > 0 else 0
    prev_time = curr_time

    current_detections = []

    # A. Custom Model (Exam-hall / Wide-angle)
    res_c = custom_model(frame, conf=0.25, verbose=False)
    for box in res_c[0].boxes:
        x1, y1, x2, y2 = box.xyxy[0].cpu().numpy().astype(int)
        conf = float(box.conf[0]) * 100
        current_detections.append((x1, y1, x2, y2, conf, "Custom"))

    # B. General Model (Close-up / Multi-angle, Class 67 = cell phone)
    if len(current_detections) == 0:
        res_g = general_model(frame, classes=[67], conf=0.30, verbose=False)
        for box in res_g[0].boxes:
            x1, y1, x2, y2 = box.xyxy[0].cpu().numpy().astype(int)
            conf = float(box.conf[0]) * 100
            current_detections.append((x1, y1, x2, y2, conf, "YOLOv8s"))

    # C. Streak & Live Metrics Update
    current_max_conf = 0.0
    if len(current_detections) > 0:
        confirm_streak += 1
        clear_streak = 0
        last_boxes = current_detections
        detected_frames += 1
        current_max_conf = max(d[4] for d in current_detections)
        all_confidences.append(current_max_conf)
    else:
        clear_streak += 1
        if clear_streak >= CLEAR_FRAMES:
            confirm_streak = 0
            last_boxes = []

    avg_conf = (sum(all_confidences) / len(all_confidences)) if all_confidences else 0.0

    # D. Bounding Boxes Draw karein (sirf confirmed detections par)
    is_alert = confirm_streak >= CONFIRM_FRAMES and len(last_boxes) > 0
    if is_alert:
        for (x1, y1, x2, y2, conf, src) in last_boxes:
            cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 0, 255), 3)
            label = f"Phone ({src}) {conf:.1f}%"
            (w, h), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.6, 2)
            cv2.rectangle(frame, (x1, y1 - 28), (x1 + w + 10, y1), (0, 0, 255), -1)
            cv2.putText(frame, label, (x1 + 5, y1 - 8),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)

    # E. Live Accuracy HUD Overlay (Top-Left Dark Panel)
    overlay = frame.copy()
    cv2.rectangle(overlay, (10, 10), (340, 165), (20, 20, 20), -1)
    cv2.addWeighted(overlay, 0.75, frame, 0.25, 0, frame)

    status_color = (0, 0, 255) if is_alert else (0, 255, 0)
    status_text = "ALERT: PHONE DETECTED" if is_alert else "STATUS: MONITORING"

    cv2.putText(frame, status_text, (20, 35),
                cv2.FONT_HERSHEY_SIMPLEX, 0.6, status_color, 2)
    cv2.putText(frame, f"Live Confidence : {current_max_conf:.1f}%", (20, 65),
                cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 1)
    cv2.putText(frame, f"Avg Accuracy    : {avg_conf:.1f}%", (20, 90),
                cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 255, 255), 1)
    cv2.putText(frame, f"Inference Speed : {fps:.1f} FPS", (20, 115),
                cv2.FONT_HERSHEY_SIMPLEX, 0.55, (255, 255, 255), 1)
    cv2.putText(frame, f"Detections/Frm  : {detected_frames}/{total_frames}", (20, 140),
                cv2.FONT_HERSHEY_SIMPLEX, 0.55, (200, 200, 200), 1)

    cv2.imshow("AI Exam Proctoring - Live Accuracy HUD", frame)

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()