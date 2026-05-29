"""
Computer vision processing for SAHAY.

This module will handle video-based behavioral signals such as:
  - Face presence ratio (time the child is present in frame).
  - Gaze ratio (proportion of time looking toward vs away from target).

It is intentionally kept separate so it can evolve independently and
optionally be deployed as a microservice when compute requirements grow.
"""

from pathlib import Path
from typing import Dict


def extract_face_and_gaze_metrics(video_path: str | Path) -> Dict[str, float]:
  """
  Placeholder function to extract face presence and gaze metrics from a video.

  A future implementation will likely use OpenCV and MediaPipe, for example:
  - Detect and track face landmarks frame-by-frame.
  - Estimate gaze direction and calculate ratios over the recording.
  """
  # TODO: Implement computer vision pipeline using OpenCV + MediaPipe.
  return {
    "face_presence_ratio": 0.0,
    "gaze_on_target_ratio": 0.0,
  }

