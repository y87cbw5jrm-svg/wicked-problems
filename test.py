"""Run functional, touch, accessibility and geometry checks."""
import subprocess
import sys
from pathlib import Path

if __name__ == '__main__':
    studio=Path(__file__).resolve().parent/'studio'
    for name in ['verify','brandingcheck','notescheck','customcheck','walkaudit','access','geometry','pathcheck','compat','visualcheck','personalcheck','evidencecheck','minoritycheck','flowcheck']:
        subprocess.run([sys.executable,str(studio/(name+'.py'))],check=True)
    subprocess.run([sys.executable,str(studio/'flowcheck.py'),'geometry'],check=True)
