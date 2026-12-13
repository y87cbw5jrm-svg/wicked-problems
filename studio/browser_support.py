"""Common settings for local browser tests and PDF export."""
import os
from pathlib import Path
import shutil

RESULTS = Path(__file__).resolve().parents[1] / 'test-results'
RESULTS.mkdir(exist_ok=True)


def launch(pw):
    """Use a selected executable, an existing Chromium install, or Playwright's browser."""
    path = os.environ.get('CHROMIUM_PATH') or shutil.which('chromium') or shutil.which('chromium-browser')
    return pw.chromium.launch(executable_path=path)
