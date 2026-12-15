"""Tell the Next.js website to drop its cached pages after content changes in the admin."""
import logging
import threading
import urllib.request

from django.conf import settings
from django.db import transaction

log = logging.getLogger(__name__)


def _post():
    req = urllib.request.Request(f"{settings.FRONTEND_INTERNAL_URL}/revalidate", method="POST", data=b"",
                                 headers={"X-Revalidate-Secret": settings.REVALIDATE_SECRET})
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            resp.read()
    except Exception as exc:          # the site still refreshes by itself within a minute
        log.warning("Website refresh failed (%s): %s", settings.FRONTEND_INTERNAL_URL, exc)


def refresh_site():
    """Best effort, after the transaction commits, without slowing down the admin."""
    if settings.FRONTEND_INTERNAL_URL and settings.REVALIDATE_SECRET:
        transaction.on_commit(lambda: threading.Thread(target=_post, daemon=True).start())


def view_on_site_url(path):
    """Absolute address on the public website for a site path ("" / None = no link)."""
    if not path:
        return None
    if path.startswith(("http://", "https://")):
        return path
    return f"{settings.FRONTEND_URL}{path}" if settings.FRONTEND_URL else path
