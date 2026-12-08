import re

from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

admin.site.site_header = "Balasore Alloys - Website Admin"
admin.site.site_title = "Balasore Alloys Admin"
admin.site.index_title = "Manage website content"

from cms.views_admin import editor_upload  # noqa: E402

urlpatterns = [
    path(f"{settings.ADMIN_URL}editor-upload/", editor_upload, name="editor_upload"),
    path(settings.ADMIN_URL, admin.site.urls),
    path("api/", include("api.urls")),
]

if settings.SERVE_MEDIA:
    static_root = settings.WEB_DIR / "static"
    urlpatterns += [
        # uploaded files, at the same /upload/... address as the PHP site
        re_path(r"^%s(?P<path>.*)$" % re.escape(settings.MEDIA_URL.lstrip("/")), serve,
                {"document_root": settings.MEDIA_ROOT}),
        # CMS page HTML stored in the database refers to images/..., css/... like the old site
        re_path(r"^(?P<path>(?:images|css|js|fonts|flexnav)/.*)$", serve, {"document_root": static_root}),
        re_path(r"^(?P<path>(?:favicon\.ico|sitemap\.xml|google48dd677a2c79a9f9\.html))$", serve,
                {"document_root": static_root}),
    ]

urlpatterns += [
    path("", include("enquiries.urls")),
    path("", include("cms.urls")),   # keep last: contains the /<section-slug> catch-all
]

handler404 = "cms.views_errors.not_found"
