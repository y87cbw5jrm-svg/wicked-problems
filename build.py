"""Rebuild the current standalone Wicked Problems application."""
from studio.build import bundle, ROOT, HERE, OUTPUT, load_cases

if __name__ == '__main__':
    bundle()
