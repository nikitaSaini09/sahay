"""Optional helper to record a short test video for CV pipeline debugging."""
import sys

try:
    import cv2

    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("No camera available")
        sys.exit(1)
    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    out = cv2.VideoWriter("demo_play.mp4", fourcc, 20.0, (640, 480))
    print("Recording 5 seconds...")
    for _ in range(100):
        ret, frame = cap.read()
        if ret:
            out.write(frame)
    cap.release()
    out.release()
    print("Saved demo_play.mp4")
except ImportError:
    print("opencv-python required")
