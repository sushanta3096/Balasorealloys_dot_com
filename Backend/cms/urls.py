from django.urls import path, re_path
from django.views.generic import RedirectView

from . import views

app_name = "cms"


def moved(name):
    return RedirectView.as_view(pattern_name=name, permanent=True, query_string=True)


urlpatterns = [
    path("", views.home, name="home"),
    path("details", views.media_detail, name="media_detail"),
    path("search", views.search, name="search"),
    path("sitemap", views.sitemap, name="sitemap"),
    path("shareholder", views.shareholder, name="shareholder"),
    path("shareholder-due", views.shareholder_due, name="shareholder_due"),
    path("disclaimer", views.static_page, {"template": "pages/disclaimer.html"}, name="disclaimer"),
    path("privacy-policy", views.static_page, {"template": "pages/privacy_policy.html"}, name="privacy_policy"),

    # ---- legacy PHP addresses -> new addresses (keeps old links / SEO working)
    path("index.php", moved("cms:home")),
    re_path(
        r"^(?:webpage2?|media2?|media_without_date2?|career2?|gallery2?|product_listing|product_details|"
        r"product_category_details)\.php$",
        views.legacy_redirect,
    ),
    path("details.php", moved("cms:media_detail")),
    path("search.php", moved("cms:search")),
    path("sitemap.php", moved("cms:sitemap")),
    path("shareholder.php", moved("cms:shareholder")),
    path("shareholder_due.php", moved("cms:shareholder_due")),
    path("disclaimer.php", moved("cms:disclaimer")),
    path("policy.php", moved("cms:privacy_policy")),
    path("privacy_policy.php", moved("cms:privacy_policy")),

    # ---- section pages by slug: /Profile, /Events, /Current-Openings ... (keep last)
    re_path(r"^(?P<slug>[A-Za-z0-9][A-Za-z0-9\-]*)/?$", views.page, name="page"),
]
