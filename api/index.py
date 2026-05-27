import sys
import os

# Add root directory to python path so we can import app and services
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app import app
