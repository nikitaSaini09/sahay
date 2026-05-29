"""
Synthetic dataset generator for SAHAY.

This module will create synthetic longitudinal behavioral datasets for:
  - Prototyping baseline and deviation detection logic.
  - Simulating different risk trajectories for testing.
  - Enabling experimentation without exposing real child data.
"""

from typing import Any, Dict, List

import numpy as np
import pandas as pd


def generate_synthetic_child_series(
  num_weeks: int = 12,
  seed: int | None = 42,
) -> pd.DataFrame:
  """
  Placeholder function to create a synthetic weekly time series
  for a single child.

  The exact distributions and patterns will be refined later to
  better reflect real-world behavior.
  """
  rng = np.random.default_rng(seed)

  weeks = np.arange(num_weeks)
  attention = rng.normal(loc=0.5, scale=0.1, size=num_weeks)
  mood = rng.normal(loc=0.5, scale=0.1, size=num_weeks)
  activity = rng.normal(loc=0.5, scale=0.1, size=num_weeks)

  df = pd.DataFrame(
    {
      "week_index": weeks,
      "attention_score": attention,
      "mood_score": mood,
      "activity_level": activity,
    }
  )
  return df


def generate_cohort(
  num_children: int = 10,
  num_weeks: int = 12,
) -> List[Dict[str, Any]]:
  """
  Placeholder function to generate a cohort of synthetic children
  and their corresponding observation time series.
  """
  return [
    {
      "child_id": i + 1,
      "series": generate_synthetic_child_series(num_weeks=num_weeks, seed=42 + i),
    }
    for i in range(num_children)
  ]

