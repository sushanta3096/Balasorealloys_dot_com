"""Content lookups shared by views, templates and search (legacy table semantics)."""
from django.db.models import F, OuterRef, Subquery

NEWEST_FIRST = [F("subyear").desc(nulls_last=True), F("submonth").desc(nulls_last=True),
                F("subday").desc(nulls_last=True), "-id"]

from .models import YES, Category, Language, MediaItem, WebSection


def published_sections():
    return Category.objects.filter(published__iexact=YES)


def published_tree():
    """Published sections as nested dicts [{node, children}], legacy order: priority desc, id."""
    nodes = list(published_sections().order_by("-priority", "id"))
    by_parent = {}
    for n in nodes:                       # children of a hidden parent stay out of the menu (as before)
        by_parent.setdefault(n.parent or 0, []).append(n)

    def build(parent_id, depth=0):
        if depth > 8:
            return []
        return [{"node": n, "children": build(n.pk, depth + 1)} for n in by_parent.get(parent_id, [])
                if n.pk != parent_id]

    return build(0)


def section_by_slug(slug):
    """Sections have no slug column: the address is derived from the title (as on the PHP
    site). Like the PHP site, 'published' only controls the menu, so hidden sections still
    open by address; when two titles give the same address the published one wins."""
    wanted = slug.strip("-").lower()
    matches = [c for c in Category.objects.order_by("-priority", "id") if c.slug.lower() == wanted]
    matches.sort(key=lambda c: not c.is_published)
    return matches[0] if matches else None


def language_fallbacks(language):
    langs = [language] if language else []
    default = Language.default()
    if default and default not in langs:
        langs.append(default)
    return langs


def page_content(category, language):
    """Latest version of a page in the visitor's language (falls back to default, then any)."""
    qs = WebSection.objects.filter(category_id=category.pk, status=1)
    for lang in language_fallbacks(language):
        row = qs.filter(language_id=lang.pk).order_by("-version", "-id").first()
        if row:
            return row.content or ""
    row = qs.order_by("-version", "-id").first()
    return (row.content or "") if row else ""


def filter_language(qs, language):
    """Rows in the visitor's language; else the default language; else all."""
    for lang in language_fallbacks(language):
        sub = qs.filter(language_id=lang.pk)
        if sub.exists():
            return sub
    return qs


def media_for(category, language, year=None):
    qs = MediaItem.objects.filter(category_id=category.pk, enabled=1)
    qs = filter_language(qs, language)
    if year:
        qs = qs.filter(subyear=year)
    return qs.order_by(*NEWEST_FIRST)


def media_years(category):
    return list(
        MediaItem.objects.filter(category_id=category.pk, enabled=1, subyear__isnull=False)
        .order_by("-subyear").values_list("subyear", flat=True).distinct()
    )


def latest_web_sections():
    """Current version of every page/language (for search)."""
    newest = (WebSection.objects.filter(category_id=OuterRef("category_id"), language_id=OuterRef("language_id"))
              .order_by("-version", "-id").values("id")[:1])
    return WebSection.objects.filter(id=Subquery(newest))
