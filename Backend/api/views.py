"""
JSON API consumed by the Next.js frontend (frontend/).

Read endpoints are public GETs. Form endpoints use Django's session (captcha)
and CSRF protection: the browser reaches them through the Next.js proxy, so it
is same-origin and the usual csrftoken cookie + X-CSRFToken header apply.
"""
import re
from html import unescape

from django import forms as djforms
from django.core.paginator import Paginator
from django.db.models import F, Q
from django.http import Http404, JsonResponse
from django.utils.html import strip_tags
from django.utils.text import Truncator
from django.views.decorators.csrf import ensure_csrf_cookie
from django.views.decorators.http import require_GET, require_http_methods

from cms.models import (
    Category, CategoryAlias, DividendStatement, JobPosition, MediaItem, Photo, PhotoCategory,
    UnclaimedDividend,
)
from cms.services import (
    NEWEST_FIRST, filter_language, latest_web_sections, media_for, media_years, page_content,
    published_sections, published_tree, section_by_slug,
)
from cms.templatetags.cms_tags import ordinal_date
from enquiries.feedback_schema import PRODUCERS
from enquiries.forms import (
    ConsumableOfferForm, CustomerFeedbackForm, EnquiryFeedbackForm, JobApplicationForm,
    ProductEnquiryForm, RawMaterialOfferForm, VendorRegistrationForm,
)
from enquiries.views import client_ip, notify

FORMS = {
    "enquiry-feedback": EnquiryFeedbackForm,
    "product-enquiry": ProductEnquiryForm,
    "vendor-registration": VendorRegistrationForm,
    "vendor-offer-raw-materials": RawMaterialOfferForm,
    "vendor-offer-consumables": ConsumableOfferForm,
    "customer-feedback": CustomerFeedbackForm,
    "career-apply": JobApplicationForm,
}

T = Category.PageType
PAGE_KIND = {
    T.WEB_PAGE: "page", T.MEDIA_DATED: "media-dated", T.MEDIA_UNDATED: "media",
    T.CAREERS: "careers", T.GALLERY: "gallery",
}
TENDER_CATEGORY_ID, CSR_CATEGORY_ID = 77, 38
HOME_NEWS_CATEGORY_ID, HOME_EVENTS_CATEGORY_ID = 40, 42


def ok(data, status=200, cache=60):
    resp = JsonResponse(data, status=status, json_dumps_params={"ensure_ascii": False})
    if cache and status == 200:
        resp["Cache-Control"] = f"public, max-age={cache}"
    return resp


def names_for(request):
    from cms.models import CategoryTranslation

    lang = getattr(request, "cms_language", None)
    if not lang:
        return {}
    return dict(CategoryTranslation.objects.filter(language_id=lang.pk).exclude(display__isnull=True)
                .exclude(display="").values_list("category_id", "display"))


def section_dict(cat, names):
    return {"id": cat.pk, "title": names.get(cat.pk) or cat.title.strip(), "url": cat.get_absolute_url() or None,
            "type": PAGE_KIND.get(cat.pagetype, "link")}


def media_dict(item, full=False):
    data = {
        "id": item.pk, "title": unescape(item.title or "").strip(), "date": item.date.isoformat() if item.date else None,
        "dateLabel": ordinal_date(item.date).replace(" ", " ") if item.date else None,
        "image": item.image_url or None, "brief": item.brief or "", "url": f"/media/{item.pk}",
    }
    if full:
        data["content"] = item.content or ""
    return data


# --------------------------------------------------------------------- site
@require_GET
def site(request):
    names = names_for(request)

    def build(items):
        return [dict(section_dict(i["node"], names), children=build(i["children"])) for i in items]

    return ok({"nav": build(published_tree())})


@require_GET
def home(request):
    lang = request.cms_language
    data = {}
    for key, cat_id in (("news", HOME_NEWS_CATEGORY_ID), ("events", HOME_EVENTS_CATEGORY_ID)):
        cat = Category.objects.filter(pk=cat_id).first()
        items = list(media_for(cat, lang)[:3]) if cat else []
        if key == "news" and cat:
            items = list(media_for(cat, lang).order_by(F("priority").desc(nulls_last=True), *NEWEST_FIRST)[:3])
        data[key] = {"url": cat.get_absolute_url() if cat else None, "items": [media_dict(i) for i in items]}
    return ok(data)


# ----------------------------------------------------------------- sections
@require_GET
def section(request, slug):
    cat = section_by_slug(slug)
    if cat is None:
        alias = CategoryAlias.objects.filter(slug__iexact=slug).first()
        target = Category.objects.filter(pk=alias.category_id).first() if alias else None
        url = target.get_absolute_url() if target else ""
        if url and url.strip("/").lower() != slug.lower():
            return ok({"redirect": url, "permanent": True})
        raise Http404("Section not found")

    names = names_for(request)
    kind = PAGE_KIND.get(cat.pagetype)
    if kind is None:
        url = cat.get_absolute_url()
        if url and url.strip("/").lower() != slug.lower():
            return ok({"redirect": url, "permanent": False})
        raise Http404("This section has no page")

    data = {
        "section": {
            **section_dict(cat, names),
            "banner": cat.banner_url or None,
            "meta": {"title": cat.meta_title or None, "description": cat.meta_content or None,
                     "keywords": cat.meta_keyword or None},
            "breadcrumb": [section_dict(c, names) for c in cat.ancestors()],
        }
    }
    lang = request.cms_language
    if kind == "page":
        data["html"] = page_content(cat, lang)
    elif kind in ("media-dated", "media"):
        year = request.GET.get("year")
        year = int(year) if year and year.isdigit() else None
        if kind == "media":
            items = media_for(cat, lang).order_by(F("priority").desc(nulls_last=True), *NEWEST_FIRST)
            per_page = 50
        else:
            items, per_page = media_for(cat, lang, year), 12
        page = Paginator(items, per_page).get_page(request.GET.get("page"))
        data["media"] = {
            "items": [media_dict(i, full=cat.pk == TENDER_CATEGORY_ID) for i in page],
            "page": page.number, "pages": page.paginator.num_pages, "total": page.paginator.count,
            "years": media_years(cat) if kind == "media-dated" else [], "year": year,
            "rawContent": cat.pk == TENDER_CATEGORY_ID,
        }
    elif kind == "gallery":
        albums = PhotoCategory.objects.filter(category_id=cat.pk, published__iexact="yes")
        photos = Photo.objects.filter(category_id=cat.pk, status=1)
        album = request.GET.get("album")
        if album and album.isdigit():
            photos = photos.filter(photocatid=int(album))
        photos = filter_language(photos, lang).order_by("-priority", "-id")
        data["gallery"] = {
            "albums": [{"id": a.pk, "title": a.title} for a in albums],
            "photos": [{"id": p.pk, "src": p.image_url, "caption": p.caption or ""} for p in photos],
            "policyPdf": "/upload/media/CSR/CSR_Policy_Final.pdf" if cat.pk == CSR_CATEGORY_ID else None,
        }
    elif kind == "careers":
        jobs = filter_language(JobPosition.objects.filter(category_id=cat.pk, status=1), lang)
        data["positions"] = [
            {"id": j.pk, "position": j.position, "code": j.pcode or "", "location": j.location or "",
             "qualification": j.qualification or "", "experience": j.experience or "",
             "responsibility": j.responsibility or ""} for j in jobs
        ]
    return ok(data)


@require_GET
def media_item(request, pk):
    item = MediaItem.objects.filter(pk=pk, enabled=1).first()
    if not item:
        raise Http404
    cat = Category.objects.filter(pk=item.category_id).first()
    data = media_dict(item, full=True)
    data["section"] = {"title": cat.title.strip(), "url": cat.get_absolute_url()} if cat else None
    return ok(data)


@require_GET
def search(request):
    query = (request.GET.get("q") or request.GET.get("query") or "").strip()[:100]
    results = []
    if len(query) >= 2:
        words = [w for w in re.split(r"\s+", query) if w]
        page_cond, media_cond = Q(), Q()
        for w in words:
            page_cond &= Q(content__icontains=w)
            media_cond &= Q(title__icontains=w) | Q(brief__icontains=w) | Q(content__icontains=w)
        pages = {c.pk: c for c in published_sections() if c.pagetype == T.WEB_PAGE}
        seen = set()
        for row in latest_web_sections().filter(page_cond, status=1, category_id__in=list(pages)):
            if row.category_id in seen:
                continue
            seen.add(row.category_id)
            results.append({"title": pages[row.category_id].title.strip(), "url": pages[row.category_id].get_absolute_url(),
                            "snippet": Truncator(unescape(strip_tags(row.content or ""))).words(35, html=False), "kind": "Page"})
        cats = {c.pk for c in published_sections()}
        for item in MediaItem.objects.filter(media_cond, enabled=1, category_id__in=list(cats))[:50]:
            results.append({"title": unescape(item.title or "").strip(), "url": f"/media/{item.pk}",
                            "snippet": Truncator(unescape(strip_tags(item.brief or item.content or ""))).words(35, html=False),
                            "kind": "News & events"})
    page = Paginator(results, 10).get_page(request.GET.get("page"))
    return ok({"query": query, "total": len(results), "page": page.number, "pages": page.paginator.num_pages,
               "results": list(page)}, cache=0)


@require_GET
def dividends(request):
    folio = (request.GET.get("folio") or "").strip()[:60]
    data = {"statements": [{"title": s.title, "url": s.file.url} for s in DividendStatement.objects.filter(enabled=True)]}
    if folio:
        data["folio"] = folio
        data["rows"] = [
            {"name": " ".join(filter(None, [r.fname, r.mname, r.lname])),
             "guardian": " ".join(filter(None, [r.gfname, r.gmname, r.glname])),
             "address": ", ".join(filter(None, [r.address, r.district, r.state, r.pin, r.country])),
             "folio": r.folio, "investmentType": r.invt or "", "amountDue": r.adue or "",
             "transferDate": r.transfer_date}
            for r in UnclaimedDividend.objects.filter(folio__iexact=folio)
        ]
    return ok(data, cache=0)


# -------------------------------------------------------------------- forms
@ensure_csrf_cookie
@require_GET
def csrf(request):
    return ok({"ok": True}, cache=0)


def field_type(field):
    w = field.widget
    if isinstance(field, djforms.FileField):
        return "file"
    if isinstance(w, djforms.HiddenInput):
        return "hidden"
    if isinstance(w, djforms.Textarea):
        return "textarea"
    if isinstance(w, djforms.Select):
        return "select"
    if isinstance(w, djforms.EmailInput):
        return "email"
    if isinstance(w, djforms.NumberInput):
        return "number"
    if w.attrs.get("type") == "date" or isinstance(w, djforms.DateInput):
        return "date"
    return "text"


def form_schema(form):
    right = set(getattr(form, "right_fields", ()))
    fields = []
    for name, f in form.fields.items():
        if name in ("captcha", "website_url"):
            continue
        item = {"name": name, "label": str(f.label or name.replace("_", " ").capitalize()),
                "type": field_type(f), "required": f.required, "column": "right" if name in right else "left"}
        if item["type"] == "select":
            item["choices"] = [{"value": str(v), "label": str(lbl)} for v, lbl in f.choices]
        if getattr(f, "min_value", None) is not None:
            item["min"] = f.min_value
        if getattr(f, "max_value", None) is not None:
            item["max"] = f.max_value
        initial = form.initial.get(name, f.initial)
        if initial not in (None, ""):
            item["initial"] = str(initial)
        fields.append(item)
    schema = {"title": form.title, "fields": fields, "captcha": form.question(), "multipart": any(
        x["type"] == "file" for x in fields)}
    if isinstance(form, CustomerFeedbackForm):
        from enquiries.feedback_schema import SECTIONS
        schema["survey"] = {
            "producers": [label for _, label in PRODUCERS],
            "sections": [{"heading": h, "comment": c, "rows": [{"label": lbl, "fields": keys} for lbl, keys in rows]}
                         for h, c, rows in SECTIONS],
            "weights": ["weight_quality", "weight_reputation", "weight_execution", "weight_service"],
            "contact": ["respondent", "company_name", "address", "email", "phone", "survey_date"],
        }
    return schema


@require_http_methods(["GET", "POST"])
def form_endpoint(request, key):
    form_class = FORMS.get(key)
    if form_class is None:
        raise Http404
    if request.method == "GET":
        form = form_class(request=request, initial={"position": request.GET.get("position", "")})
        return ok(form_schema(form), cache=0)

    form = form_class(request.POST, request.FILES, request=request)
    if not form.is_valid():
        form.new_challenge()
        errors = {k: [str(e) for e in v] for k, v in form.errors.items()}
        return ok({"ok": False, "errors": errors, "captcha": form.question()}, status=400, cache=0)
    obj = form.save(commit=False)
    obj.ip_address = client_ip(request)
    if hasattr(obj, "form_type") and not obj.form_type:
        obj.form_type = form.form_type
    obj.save()
    notify(form, obj, request)
    form.new_challenge()
    return ok({"ok": True, "message": "Thank you. Your details have been submitted successfully.",
               "captcha": form.question()}, cache=0)
