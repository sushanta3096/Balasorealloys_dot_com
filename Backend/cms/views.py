import re

from django.core.paginator import Paginator
from django.db.models import F, Q
from django.http import Http404
from django.shortcuts import get_object_or_404, redirect, render
from django.utils.html import strip_tags
from django.utils.text import Truncator

from enquiries.forms import JobApplicationForm
from enquiries.views import handle_form

from .models import (
    YES, Category, CategoryAlias, DividendStatement, JobPosition, MediaItem, Photo, PhotoCategory,
    UnclaimedDividend,
)
from .services import (
    NEWEST_FIRST,
    filter_language, latest_web_sections, media_for, media_years, page_content, published_sections,
    section_by_slug,
)

TENDER_CATEGORY_ID = 77          # legacy: tender listing shows raw content only
CSR_CATEGORY_ID = 38             # legacy: CSR gallery shows the CSR policy link
HOME_NEWS_CATEGORY_ID = 40       # Current News
HOME_EVENTS_CATEGORY_ID = 42     # Events


# ----------------------------------------------------------------------- home
def home(request):
    lang = request.cms_language
    ctx = {}
    for key, cat_id in (("home_news", HOME_NEWS_CATEGORY_ID), ("home_event", HOME_EVENTS_CATEGORY_ID)):
        cat = Category.objects.filter(pk=cat_id).first()
        ctx[key] = media_for(cat, lang).first() if cat else None
        ctx[key + "_url"] = cat.get_absolute_url() if cat else "/"
    return render(request, "pages/home.html", ctx)


# ------------------------------------------------------------ section pages
def page(request, slug):
    category = section_by_slug(slug)
    if category is None:
        alias = CategoryAlias.objects.filter(slug__iexact=slug).first()
        target = Category.objects.filter(pk=alias.category_id).first() if alias else None
        url = target.get_absolute_url() if target else ""
        if url and url.strip("/").lower() != slug.strip("/").lower():
            return redirect(url, permanent=True)
        raise Http404("Page not found")

    T = Category.PageType
    handlers = {
        T.WEB_PAGE: _web_page,
        T.MEDIA_DATED: _media_dated,
        T.CAREERS: _careers,
        T.MEDIA_UNDATED: _media_undated,
        T.GALLERY: _gallery,
    }
    handler = handlers.get(category.pagetype)
    if handler is None:  # menu heading / custom link
        target = category.get_absolute_url()
        if target and target.lstrip("/").lower() != slug.lower():
            return redirect(target)
        raise Http404("This section has no page")
    return handler(request, category)


def _base_ctx(category):
    return {"category": category, "breadcrumb": category.ancestors()}


def _web_page(request, category):
    ctx = _base_ctx(category)
    ctx["content"] = page_content(category, request.cms_language)
    return render(request, "pages/webpage.html", ctx)


def _paginate(request, items, per_page):
    paginator = Paginator(items, per_page)
    return paginator.get_page(request.GET.get("pagenum") or request.GET.get("page"))


def _media_dated(request, category):
    year = request.GET.get("year")
    year = int(year) if year and year.isdigit() else None
    ctx = _base_ctx(category)
    per_page = request.GET.get("numresult")
    per_page = int(per_page) if per_page and per_page.isdigit() and 0 < int(per_page) <= 100 else 10
    ctx.update({
        "page_obj": _paginate(request, media_for(category, request.cms_language, year), per_page),
        "years": media_years(category),
        "selected_year": year,
        "raw_content_only": category.pk == TENDER_CATEGORY_ID,
    })
    return render(request, "pages/media_dated.html", ctx)


def _media_undated(request, category):
    ctx = _base_ctx(category)
    items = media_for(category, request.cms_language).order_by(
        F("priority").desc(nulls_last=True), *NEWEST_FIRST)
    ctx["page_obj"] = _paginate(request, items, 50)
    return render(request, "pages/media_undated.html", ctx)


def _gallery(request, category):
    ctx = _base_ctx(category)
    photos = Photo.objects.filter(category_id=category.pk, status=1)
    album_id = request.GET.get("photo_catid")
    albums = PhotoCategory.objects.filter(category_id=category.pk, published__iexact=YES)
    if album_id and album_id.isdigit() and album_id != "99999":
        photos = photos.filter(photocatid=int(album_id))
    photos = filter_language(photos, request.cms_language).order_by("-priority", "-id")
    ctx.update({
        "photos": photos,
        "albums": albums,
        "selected_album": album_id,
        "show_csr_policy": category.pk == CSR_CATEGORY_ID,
    })
    return render(request, "pages/gallery.html", ctx)


def _careers(request, category):
    positions = filter_language(
        JobPosition.objects.filter(category_id=category.pk, status=1), request.cms_language
    )
    ctx = _base_ctx(category)
    ctx["positions"] = positions
    return handle_form(
        request, JobApplicationForm, "pages/careers.html", ctx,
        form_kwargs={"initial": {"position": request.GET.get("position", "")}},
    )



def media_detail(request):
    """Popup window opened by 'Read more' on media listings (legacy details.php?mid=)."""
    mid = request.GET.get("mid", "")
    if not mid.isdigit():
        raise Http404
    item = get_object_or_404(MediaItem, pk=int(mid), enabled=1)
    return render(request, "pages/media_detail.html", {"item": item})


# ----------------------------------------------------------------- misc pages
def sitemap(request):
    return render(request, "pages/sitemap.html")


def search(request):
    query = (request.GET.get("query") or request.GET.get("q") or "").strip()[:100]
    results = []
    if len(query) >= 2:
        words = [w for w in re.split(r"\s+", query) if w]
        page_cond = Q()
        media_cond = Q()
        for w in words:
            page_cond &= Q(content__icontains=w)
            media_cond &= Q(title__icontains=w) | Q(brief__icontains=w) | Q(content__icontains=w)
        seen = set()
        visible = {c.pk: c for c in published_sections() if c.pagetype == Category.PageType.WEB_PAGE}
        for row in latest_web_sections().filter(page_cond, status=1, category_id__in=list(visible)):
            if row.category_id in seen:
                continue
            seen.add(row.category_id)
            row.category = visible[row.category_id]
            results.append({
                "title": row.category.title,
                "url": row.category.get_absolute_url(),
                "snippet": Truncator(strip_tags(row.content)).words(40, html=False),
            })
        cats = {c.pk: c for c in published_sections()}
        media = MediaItem.objects.filter(media_cond, enabled=1, category_id__in=list(cats))
        for item in media[:50]:
            results.append({
                "title": item.title,
                "url": cats[item.category_id].get_absolute_url(),
                "snippet": Truncator(strip_tags(item.brief or item.content)).words(40, html=False),
            })
    page_obj = Paginator(results, 10).get_page(request.GET.get("page"))
    return render(request, "pages/search.html", {"query": query, "page_obj": page_obj, "total": len(results)})


def shareholder(request):
    return render(request, "pages/shareholder.html", {
        "statements": DividendStatement.objects.filter(enabled=True),
    })


def shareholder_due(request):
    folio = (request.POST.get("folio") or request.GET.get("folio") or "").strip()[:60]
    rows = None
    if folio:
        rows = UnclaimedDividend.objects.filter(folio__iexact=folio)
    return render(request, "pages/shareholder_due.html", {"folio": folio, "rows": rows})


def static_page(request, template):
    return render(request, template)


# ------------------------------------------------------- legacy URL redirects
def legacy_redirect(request):
    """Old PHP URLs (webpage.php?catid=24, media.php?catid=42 ...) -> new section URL."""
    catid = request.GET.get("catid", "")
    if catid.isdigit():
        category = Category.objects.filter(pk=int(catid)).first()
        if category and category.get_absolute_url():
            target = category.get_absolute_url()
            extra = request.GET.copy()
            for key in ("catid", "title", "p_type", "parent", "status", "scat"):
                extra.pop(key, None)
            if extra:
                target += "?" + extra.urlencode()
            return redirect(target, permanent=True)
    return redirect("cms:home", permanent=True)
