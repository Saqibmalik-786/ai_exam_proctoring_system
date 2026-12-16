import cv2
from ultralytics import YOLO

# 1. Dono models load karein
custom_model = YOLO("models/best.pt")
general_model = YOLO("yolov8s.pt")

cap = cv2.VideoCapture(0)
if not cap.isOpened():
    print("Error: Webcam open nahi ho raha!")
    exit()

# Smart Asymmetric Thresholds (No Flicker + Instant Removal)
detected_streak = 0   # Lagatar kitne frames se phone dikh raha hai
missing_streak = 0    # Lagatar kitne frames se phone gayab hai
last_boxes = []

CONFIRM_FRAMES = 4    # 4 frames (~0.15 sec) dikhne par hi alert active hoga (false alert rokne ke liye)
CLEAR_FRAMES = 3      # 3 frames (~0.1 sec) hatne par foran label remove ho jayega

print("Smart Exam Proctoring shuru... Band karne ke liye 'q' dabayein.")

while True:
    ret, frame = cap.read()
    if not ret:
        break

    frame = cv2.flip(frame, 1)
    current_detections = []

    # A. Custom Model (Door / Exam Hall angles)
    res_custom = custom_model(frame, conf=0.25, verbose=False)
    for box in res_custom[0].boxes:
        x1, y1, x2, y2 = box.xyxy[0].cpu().numpy().astype(int)
        conf = float(box.conf[0])
        current_detections.append((x1, y1, x2, y2, conf))

    # B. General Model (Paas / Close-up angles)
    if len(current_detections) == 0:
        res_gen = general_model(frame, classes=[67], conf=0.35, verbose=False)
        for box in res_gen[0].boxes:
            x1, y1, x2, y2 = box.xyxy[0].cpu().numpy().astype(int)
            conf = float(box.conf[0])
            current_detections.append((x1, y1, x2, y2, conf))

    # C. Streak Update Logic
    if len(current_detections) > 0:
        detected_streak += 1
        missing_streak = 0
        last_boxes = current_detections
    else:
        missing_streak += 1
        if missing_streak >= CLEAR_FRAMES:
            # Phone hat gaya hai -> foran reset karein
            detected_streak = 0
            last_boxes = []

    # D. Sirf tab Alert show karein jab kam az kam 4 frames confirm ho chuka ho
    if detected_streak >= CONFIRM_FRAMES and len(last_boxes) > 0:
        for (x1, y1, x2, y2, conf) in last_boxes:
            # Red Box
            cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 0, 255), 3)

            # Label tag
            label = f"Mobile Phone {conf*100:.0f}%"
            (w, h), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.7, 2)
            cv2.rectangle(frame, (x1, y1 - 30), (x1 + w + 10, y1), (0, 0, 255), -1)
            cv2.putText(frame, label, (x1 + 5, y1 - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)

        # Top Red Alert Banner
        cv2.rectangle(frame, (15, 15), (530, 60), (0, 0, 255), -1)
        cv2.putText(
            frame,
            "ALERT: MOBILE PHONE DETECTED!",
            (25, 45),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.85,
            (255, 255, 255),
            2
        )

    cv2.imshow("AI Exam Proctoring - Live Phone Detection", frame)

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()