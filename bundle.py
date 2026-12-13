"""Generate and verify all current deliverables."""
from pathlib import Path
import subprocess
import sys

if __name__ == "__main__":
    subprocess.run([sys.executable, str(Path(__file__).parent / "studio" / "release.py")], check=True)
    subprocess.run([sys.executable, str(Path(__file__).parent / "studio" / "exportplates.py")], check=True)
