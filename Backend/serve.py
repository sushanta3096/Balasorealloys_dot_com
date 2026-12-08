"""Production entry point (works on Windows and Linux): python serve.py"""
import os

from waitress import serve

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
from config.wsgi import application  # noqa: E402

if __name__ == "__main__":
    serve(
        application,
        host=os.environ.get("APP_HOST", "0.0.0.0"),
        port=int(os.environ.get("APP_PORT", "8000")),
        threads=int(os.environ.get("APP_THREADS", "8")),
    )
