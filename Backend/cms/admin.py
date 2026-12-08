"""Website admin (replaces the old ionCube-encoded wAdmin CMS)."""
import os

from django import forms
from django.contrib import admin, messages
from django.core.files.storage import default_storage
from django.db.models import Max
from django.utils import timezone
from django.urls import reverse
from django.utils.html import format_html
from django.utils.text import get_valid_filename
from tinymce.widgets import AdminTinyMCE

from .models import (
    Category, CategoryAlias, CategoryTranslation, DividendStatement, JobPosition, Language,
    LegacyJobApplication, MediaItem, Photo, PhotoCategory, UnclaimedDividend, WebSection,
)
from .services import latest_web_sections
from .site_refresh import refresh_site, view_on_site_url

EDITOR = AdminTinyMCE()   # rich-text editor (TinyMCE), see TINYMCE_DEFAULT_CONFIG in settings


def site_link(url, label="View on site"):
    url = view_on_site_url(url)
    return format_html('<a href="{}" target="_blank" rel="noopener">{} ↗</a>', url, label) if url else "—"


class SiteContentAdmin(admin.ModelAdmin):
    """Admin for anything shown on the website: refresh the site's cache after every change."""

    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        refresh_site()

    def delete_model(self, request, obj):
        super().delete_model(request, obj)
        refresh_site()

    def delete_queryset(self, request, queryset):
        super().delete_queryset(request, queryset)
        refresh_site()


def store_upload(upload, subdir):
    """Save an uploaded file under upload/<subdir>/ and return the stored file name."""
    name = default_storage.save(f"{subdir}/{get_valid_filename(os.path.basename(upload.name))}", upload)
    return name.split("/", 1)[1]


def section_choices():
    return [(0, "— top level —")] + [
        (c.pk, f"{c.title.strip()} (#{c.pk})") for c in Category.objects.order_by("title")
    ]


def stamp(obj, request):
    if hasattr(obj, "updateby"):
        obj.updateby = request.user.get_username()


# ------------------------------------------------------------------- language
@admin.register(Language)
class LanguageAdmin(admin.ModelAdmin):
    list_display = ["language_name", "default_language", "enable"]


# ------------------------------------------------------------------- sections
class CategoryForm(forms.ModelForm):
    parent = forms.TypedChoiceField(coerce=int, choices=section_choices, initial=0)
    banner_upload = forms.FileField(required=False, help_text="Upload a new banner (1400x247).")

    class Meta:
        model = Category
        fields = ["title", "parent", "pagetype", "url", "priority", "published", "image", "banner_upload",
                  "meta_title", "meta_keyword", "meta_content"]


class TranslationInline(admin.TabularInline):
    model = CategoryTranslation
    fk_name = "category"
    fields = ["language", "display"]
    extra = 0


@admin.register(Category)
class CategoryAdmin(SiteContentAdmin):
    form = CategoryForm
    list_display = ["id", "title", "parent_name", "pagetype", "address", "page_text", "priority", "published"]
    list_display_links = ["id", "title"]
    list_editable = ["priority", "published"]
    list_filter = ["pagetype", "published"]
    search_fields = ["title"]
    inlines = [TranslationInline]

    @admin.display(description="Parent")
    def parent_name(self, obj):
        p = obj.parent_obj()
        return p.title if p else "—"

    @admin.display(description="Address")
    def address(self, obj):
        url = obj.get_absolute_url()
        return site_link(url, url) if url else "—"

    @admin.display(description="Page text")
    def page_text(self, obj):
        if obj.pagetype != Category.PageType.WEB_PAGE:
            return "—"
        latest = WebSection.objects.filter(category_id=obj.pk).order_by("-version", "-id").first()
        if latest:
            return format_html('<a href="{}">Edit text</a>', reverse("admin:cms_websection_change", args=[latest.pk]))
        return format_html('<a href="{}?category={}">Add text</a>', reverse("admin:cms_websection_add"), obj.pk)

    def view_on_site(self, obj):
        return view_on_site_url(obj.get_absolute_url())

    def save_model(self, request, obj, form, change):
        upload = form.cleaned_data.get("banner_upload")
        if upload:
            obj.image = store_upload(upload, "catimage")
        super().save_model(request, obj, form, change)

    def save_formset(self, request, form, formset, change):
        formset.save()


@admin.register(CategoryAlias)
class CategoryAliasAdmin(SiteContentAdmin):
    list_display = ["slug", "category_id"]


# --------------------------------------------------------------- page content
class WebSectionForm(forms.ModelForm):
    category = forms.ModelChoiceField(
        label="Section", queryset=Category.objects.filter(pagetype=Category.PageType.WEB_PAGE).order_by("title"))

    class Meta:
        model = WebSection
        fields = ["category", "language", "content"]
        widgets = {"content": EDITOR}


class VersionFilter(admin.SimpleListFilter):
    """Default: only the live (newest) version of each page. Old versions stay available as history."""
    title = "versions"
    parameter_name = "versions"

    def lookups(self, request, model_admin):
        return [("all", "All versions (history)")]

    def choices(self, changelist):
        yield {"selected": self.value() is None, "display": "Live version only",
               "query_string": changelist.get_query_string(remove=[self.parameter_name])}
        yield {"selected": self.value() == "all", "display": "All versions (history)",
               "query_string": changelist.get_query_string({self.parameter_name: "all"})}

    def queryset(self, request, queryset):
        if self.value() == "all":
            return queryset
        return queryset.filter(id__in=latest_web_sections().values("id"))


class SectionFilter(admin.SimpleListFilter):
    title = "section"
    parameter_name = "section"

    def lookups(self, request, model_admin):
        return [(c.pk, c.title.strip()) for c in
                Category.objects.filter(pagetype=Category.PageType.WEB_PAGE).order_by("title")]

    def queryset(self, request, queryset):
        return queryset.filter(category_id=self.value()) if self.value() else queryset


@admin.register(WebSection)
class WebSectionAdmin(SiteContentAdmin):
    """Saving always creates a NEW version; older versions stay as history."""

    form = WebSectionForm
    list_display = ["section", "language", "version", "idate", "updateby", "history", "site"]
    list_display_links = ["section"]
    list_filter = [VersionFilter, SectionFilter]
    list_select_related = ["category", "language"]
    search_fields = ["category__title", "content"]
    search_help_text = "Search by section title or by words in the page text."
    list_per_page = 50

    def get_queryset(self, request):
        qs = super().get_queryset(request).order_by("category__title", "category_id", "-version")
        match = getattr(request, "resolver_match", None)
        if match and match.url_name == "cms_websection_changelist":
            qs = qs.defer("content")      # the list never shows the HTML; loading it takes seconds
        return qs

    def _category(self, obj):
        try:
            return obj.category
        except Category.DoesNotExist:
            return None

    @admin.display(description="Section", ordering="category__title")
    def section(self, obj):
        c = self._category(obj)
        return c.title.strip() if c else f"#{obj.category_id}"

    @admin.display(description="History")
    def history(self, obj):
        url = reverse("admin:cms_websection_changelist")
        return format_html('<a href="{}?versions=all&section={}">All versions</a>', url, obj.category_id)

    @admin.display(description="Website")
    def site(self, obj):
        c = self._category(obj)
        return site_link(c.get_absolute_url() if c else None)

    def view_on_site(self, obj):
        c = self._category(obj)
        return view_on_site_url(c.get_absolute_url()) if c else None

    def change_view(self, request, object_id, form_url="", extra_context=None):
        obj = self.get_object(request, object_id)
        if obj is not None and request.method == "GET":
            newest = WebSection.objects.filter(category_id=obj.category_id, language_id=obj.language_id) \
                .aggregate(v=Max("version"))["v"] or 0
            if obj.version < newest:
                messages.warning(request, f"You are looking at an OLD version (v{obj.version}); the website shows "
                                          f"v{newest}. Saving this form makes this text the live version again.")
            else:
                messages.info(request, f"Live version v{obj.version}. Saving keeps this version as history and "
                                       f"publishes your changes as v{newest + 1}.")
        return super().change_view(request, object_id, form_url, extra_context)

    def save_model(self, request, obj, form, change):
        latest = WebSection.objects.filter(category_id=obj.category_id, language_id=obj.language_id) \
            .aggregate(v=Max("version"))["v"] or 0
        obj.id = None                      # always insert: previous version is kept
        obj._state.adding = True
        obj.version = latest + 1
        obj.status = 1
        obj.idate = timezone.localdate().strftime("%m/%d/%y")
        stamp(obj, request)
        super().save_model(request, obj, form, change)


# ---------------------------------------------------------------------- media
class MediaItemForm(forms.ModelForm):
    image_upload = forms.FileField(required=False, help_text="Upload a new image (stored in upload/news/).")

    class Meta:
        model = MediaItem
        fields = ["category", "language", "title", "subday", "submonth", "subyear", "brief", "content",
                  "news_file", "image_upload", "priority", "enabled"]
        widgets = {"content": EDITOR, "brief": forms.Textarea(attrs={"rows": 4})}


@admin.register(MediaItem)
class MediaItemAdmin(SiteContentAdmin):
    form = MediaItemForm
    list_display = ["title", "section", "subyear", "submonth", "subday", "enabled", "priority", "site"]
    list_editable = ["enabled"]
    list_filter = ["category", "enabled", "subyear"]
    search_fields = ["title", "brief", "content"]

    def formfield_for_foreignkey(self, db_field, request, **kwargs):
        if db_field.name == "category":
            kwargs["queryset"] = Category.objects.filter(pagetype__in=[3, 6]).order_by("title")
        return super().formfield_for_foreignkey(db_field, request, **kwargs)

    @admin.display(description="Section")
    def section(self, obj):
        c = Category.objects.filter(pk=obj.category_id).first()
        return c.title if c else f"#{obj.category_id}"

    @admin.display(description="Website")
    def site(self, obj):
        return site_link(f"/media/{obj.pk}") if obj.enabled == 1 else "hidden"

    def view_on_site(self, obj):
        return view_on_site_url(f"/media/{obj.pk}")

    def save_model(self, request, obj, form, change):
        upload = form.cleaned_data.get("image_upload")
        if upload:
            obj.news_file = store_upload(upload, "news")
        if obj.subyear and obj.submonth and obj.subday:
            obj.dated = f"{obj.submonth:02d}/{obj.subday:02d}/{obj.subyear % 100:02d}"
        stamp(obj, request)
        super().save_model(request, obj, form, change)


# -------------------------------------------------------------------- gallery
@admin.register(PhotoCategory)
class PhotoCategoryAdmin(SiteContentAdmin):
    list_display = ["title", "category_id", "parent", "priority", "published"]
    list_filter = ["category"]


class PhotoForm(forms.ModelForm):
    photo_upload = forms.FileField(required=False, help_text="Upload a photo (stored in upload/photogallery/).")

    class Meta:
        model = Photo
        fields = ["category", "photocatid", "language", "large_link", "photo_upload", "caption", "priority",
                  "status"]

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["large_link"].required = False

    def clean(self):
        data = super().clean()
        if not data.get("large_link") and not data.get("photo_upload"):
            raise forms.ValidationError("Upload a photo or give its path.")
        return data


@admin.register(Photo)
class PhotoAdmin(SiteContentAdmin):
    form = PhotoForm
    list_display = ["thumb", "caption", "category_id", "photocatid", "priority", "status"]
    list_editable = ["priority", "status"]
    list_filter = ["category", "status"]
    search_fields = ["caption", "large_link"]

    @admin.display(description="")
    def thumb(self, obj):
        return format_html('<img src="{}" style="height:50px">', obj.image_url) if obj.image_url else ""

    def save_model(self, request, obj, form, change):
        upload = form.cleaned_data.get("photo_upload")
        if upload:
            obj.large_link = "/upload/photogallery/" + store_upload(upload, "photogallery")
        super().save_model(request, obj, form, change)


# --------------------------------------------------------------------- careers
@admin.register(JobPosition)
class JobPositionAdmin(SiteContentAdmin):
    list_display = ["position", "pcode", "location", "category_id", "status", "priority"]
    list_editable = ["status", "priority"]
    search_fields = ["position", "pcode", "location"]


@admin.register(LegacyJobApplication)
class LegacyJobApplicationAdmin(admin.ModelAdmin):
    list_display = ["appdate", "name", "position", "mob", "location", "resume"]
    search_fields = ["name", "position", "mob", "contact", "qualification"]
    date_hierarchy = "appdate"
    list_per_page = 50

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False

    @admin.display(description="Resume")
    def resume(self, obj):
        return format_html('<a href="{}" target="_blank">download</a>', obj.resume_url) if obj.image else "—"


# ------------------------------------------------------------------- investors
@admin.register(DividendStatement)
class DividendStatementAdmin(SiteContentAdmin):
    list_display = ["title", "file", "priority", "enabled"]
    list_editable = ["priority", "enabled"]


@admin.register(UnclaimedDividend)
class UnclaimedDividendAdmin(admin.ModelAdmin):
    list_display = ["folio", "fname", "lname", "invt", "adue", "transfer_date"]
    search_fields = ["folio", "fname", "lname"]
