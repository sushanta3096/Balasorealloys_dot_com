from django.conf import settings
from django.utils import timezone

from .models import CategoryTranslation
from .services import published_tree


def site(request):
    lang = getattr(request, "cms_language", None)
    try:
        nav = published_tree()
        names = dict(
            CategoryTranslation.objects.filter(language_id=lang.pk).exclude(display__isnull=True)
            .exclude(display="").values_list("category_id", "display")
        ) if lang else {}
    except Exception:  # database not ready (first migrate) - render without a menu
        nav, names = [], {}
    return {
        "nav_tree": nav,
        "current_year": timezone.localdate().year,
        "GOOGLE_ANALYTICS_ID": settings.GOOGLE_ANALYTICS_ID,
        "ZOPIM_KEY": settings.ZOPIM_KEY,
        "cms_language": lang,
        "cms_names": names,           # section id -> translated display name (one query)
    }
