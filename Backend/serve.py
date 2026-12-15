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
        # Waitress deletes X-Forwarded-* headers from senders it does not trust. Behind TLS
        # that hides "this request was https" from Django, and with DJANGO_SECURE on every
        # request is redirected to https again, forever. Trust the proto header from the
        # local nginx and the Next.js server (both on 127.0.0.1: host networking).
        trusted_proxy=os.environ.get("TRUSTED_PROXY", "127.0.0.1"),
        trusted_proxy_headers={"x-forwarded-proto"},
    )
