"""
Website content models, mapped 1:1 onto the EXISTING legacy tables in the
PostgreSQL schema `balasore_cms` (migrated from the old PHP/MySQL CMS).

* Table and column names are the legacy ones, so the live content is used as-is.
* The legacy tables have no id sequence (lost in the MySQL -> PostgreSQL move),
  so new rows get `max(id) + 1` (see LegacyIdModel).
* Flags keep their legacy encoding: categories.published is 'yes'/'no', the
  other enable/status columns are integers (1 = on).
* Migration 0001 describes these tables; on the existing database it is
  applied with `--fake`, see README. Only tables prefixed `web_` are new.
"""
import datetime
import re
from urllib.parse import quote, urlsplit

from django.conf import settings
from django.db import connection, models, transaction
from django.db.models import Max
from django.urls import reverse

YES, NO = "yes", "no"
YES_NO = [(YES, "Yes"), (NO, "No")]
ON_OFF = [(1, "Yes"), (0, "No")]
SITE_HOSTS = ("balasorealloys.com", "www.balasorealloys.com", "balasorealloys.in", "www.balasorealloys.in")


def legacy_slugify(title: str) -> str:
    """Slug rule of the PHP site: non-alphanumerics -> '-', collapse '--'."""
    slug = re.sub(r"[^a-z0-9]+", "-", title or "", flags=re.I)
    return slug.replace("--", "-").strip("-")


def media_url(subdir: str, name: str) -> str:
    """URL of a legacy file name stored relative to an upload/ sub-folder."""
    name = (name or "").strip()
    if not name:
        return ""
    if re.match(r"^(https?:)?//|^/", name):
        return local_url(name)
    return f"{settings.MEDIA_URL}{subdir}/{quote(name)}"


def local_url(url: str) -> str:
    """'https://www.balasorealloys.com/upload/x.jpg' -> '/upload/x.jpg' (works on any host)."""
    url = (url or "").strip()
    parts = urlsplit(url)
    if parts.netloc.lower() in SITE_HOSTS:
        return parts.path + (f"?{parts.query}" if parts.query else "")
    return url


class LegacyIdModel(models.Model):
    """Integer primary key without a database sequence: assigned as max(id)+1."""

    id = models.IntegerField(primary_key=True, editable=False, blank=True)

    class Meta:
        abstract = True

    def save(self, *args, **kwargs):
        if self.id is None:
            with transaction.atomic():
                if connection.vendor == "postgresql":
                    with connection.cursor() as cur:  # serialise id allocation per table
                        cur.execute("SELECT pg_advisory_xact_lock(hashtext(%s))", [self._meta.db_table])
                self.id = (type(self).objects.aggregate(m=Max("id"))["m"] or 0) + 1
                kwargs["force_insert"] = True
                return super().save(*args, **kwargs)
        return super().save(*args, **kwargs)


class Language(LegacyIdModel):
    language_name = models.CharField(max_length=200)
    default_language = models.IntegerField(default=0, choices=ON_OFF)
    enable = models.IntegerField(default=1, choices=ON_OFF)

    class Meta:
        db_table = "language_master"
        ordering = ["-default_language", "id"]

    def __str__(self):
        return self.language_name

    @classmethod
    def default(cls):
        return cls.objects.filter(enable=1).order_by("-default_language", "id").first()


class Category(LegacyIdModel):
    """A website section = one node of the navigation tree."""

    class PageType(models.IntegerChoices):
        WEB_PAGE = 1, "Web page (HTML content)"
        PRODUCTS = 2, "Product listing (unused)"
        MEDIA_DATED = 3, "Media listing with dates (events, tenders)"
        CAREERS = 4, "Career openings"
        MENU_LINK = 5, "Menu heading / custom link"
        MEDIA_UNDATED = 6, "Media listing without dates (news)"
        GALLERY = 7, "Photo gallery"

    title = models.CharField(max_length=200, help_text="Also gives the page address: 'Board of Directors' -> /Board-of-Directors")
    display = models.CharField(max_length=200, blank=True, null=True)
    descrip = models.TextField("description", blank=True, null=True)
    parent = models.IntegerField(default=0, help_text="Id of the parent section (0 = top level).")
    priority = models.IntegerField(default=1, help_text="Higher numbers come first in menus.")
    published = models.CharField(max_length=100, choices=YES_NO, default=YES)
    pagetype = models.IntegerField("page type", choices=PageType.choices, default=PageType.WEB_PAGE)
    url = models.TextField(blank=True, null=True,
                           help_text="Only for 'Menu heading / custom link': where the item points ('#' = no link).")
    image = models.TextField("banner image", blank=True, null=True, help_text="File in upload/catimage/")
    meta_title = models.TextField(blank=True, null=True)
    meta_content = models.TextField("meta description", blank=True, null=True)
    meta_keyword = models.TextField("meta keywords", blank=True, null=True)
    user_groupid = models.CharField(max_length=10, blank=True, null=True, editable=False)
    ddisplay = models.IntegerField(blank=True, null=True, editable=False)
    cat_list_img = models.TextField(blank=True, null=True, editable=False)
    sub_cat_flag = models.IntegerField(blank=True, null=True)

    class Meta:
        db_table = "categories"
        ordering = ["-priority", "id"]
        verbose_name = "section"
        verbose_name_plural = "sections"

    def __str__(self):
        return f"{self.title} (#{self.pk})"

    # ----------------------------------------------------------------- helpers
    @property
    def is_published(self):
        return (self.published or "").lower() == YES

    @property
    def slug(self):
        return legacy_slugify(self.title)

    @property
    def banner_url(self):
        return media_url("catimage", self.image) if self.image and len(self.image.strip()) >= 4 else ""

    def get_absolute_url(self):
        if self.pagetype == self.PageType.MENU_LINK:
            url = (self.url or "").split('"')[0].strip()   # some legacy rows carry junk after a quote
            if not url or url == "#":
                return ""
            if re.match(r"^(https?:)?//", url):
                return local_url(url)
            return url if url.startswith("/") else "/" + url
        return reverse("cms:page", args=[self.slug])

    def display_name(self, language=None):
        if language is not None:
            tr = CategoryTranslation.objects.filter(category_id=self.pk, language_id=language.pk).first()
            if tr and tr.display:
                return tr.display
        return self.title.strip()

    def parent_obj(self):
        return Category.objects.filter(pk=self.parent).first() if self.parent else None

    def ancestors(self):
        chain, node, seen = [], self, set()
        while node is not None and node.pk not in seen:
            seen.add(node.pk)
            chain.append(node)
            node = node.parent_obj()
        return list(reversed(chain))


class CategoryTranslation(LegacyIdModel):
    category = models.ForeignKey(Category, db_column="catid", db_constraint=False,
                                 on_delete=models.DO_NOTHING, related_name="translations")
    language = models.ForeignKey(Language, db_column="language_id", db_constraint=False,
                                 on_delete=models.DO_NOTHING)
    display = models.TextField(blank=True, null=True)
    descrip = models.TextField(blank=True, null=True)

    class Meta:
        db_table = "cat_language"

    def __str__(self):
        return self.display or ""


class WebSection(LegacyIdModel):
    """HTML body of a web page. Every edit adds a version; the highest is shown."""

    category = models.ForeignKey(Category, db_column="web_sec_id", db_constraint=False,
                                 on_delete=models.DO_NOTHING, related_name="contents")
    language = models.ForeignKey(Language, db_column="language_id", db_constraint=False,
                                 on_delete=models.DO_NOTHING)
    content = models.TextField(blank=True, null=True)
    status = models.IntegerField(default=1, choices=ON_OFF)
    version = models.IntegerField(default=1)
    idate = models.CharField("saved on", max_length=20, blank=True, null=True)
    updateby = models.CharField("saved by", max_length=100, blank=True, null=True)

    class Meta:
        db_table = "websection"
        ordering = ["category_id", "-version"]
        verbose_name = "page content"
        verbose_name_plural = "page contents"

    def __str__(self):
        return f"Section #{self.category_id} v{self.version}"


class MediaItem(LegacyIdModel):
    """News / events / press releases / tenders."""

    category = models.ForeignKey(Category, db_column="catid", db_constraint=False,
                                 on_delete=models.DO_NOTHING, related_name="media_items")
    language = models.ForeignKey(Language, db_column="language_id", db_constraint=False,
                                 on_delete=models.DO_NOTHING)
    title = models.TextField()
    brief = models.TextField(blank=True, null=True, help_text="Short text shown on the listing page.")
    content = models.TextField(blank=True, null=True, help_text="Full HTML shown in the 'Read more' window.")
    news_file = models.TextField("image", blank=True, null=True, help_text="File in upload/news/")
    m_type = models.IntegerField(blank=True, null=True, editable=False)
    subday = models.IntegerField("day", blank=True, null=True)
    submonth = models.IntegerField("month", blank=True, null=True)
    subyear = models.IntegerField("year", blank=True, null=True)
    enabled = models.IntegerField(default=1, choices=ON_OFF)
    priority = models.IntegerField(blank=True, null=True)
    updateby = models.CharField(max_length=100, blank=True, null=True, editable=False)
    dated = models.CharField(max_length=20, blank=True, null=True, editable=False)

    class Meta:
        db_table = "media_content"
        ordering = ["-subyear", "-submonth", "-subday", "-id"]
        verbose_name = "media item"

    def __str__(self):
        return (self.title or "").strip()

    @property
    def date(self):
        try:
            if self.subyear and self.submonth and self.subday:
                return datetime.date(self.subyear, self.submonth, self.subday)
        except ValueError:
            pass
        return None

    @property
    def image_url(self):
        return media_url("news", self.news_file) if self.news_file and len(self.news_file.strip()) > 4 else ""

    def get_absolute_url(self):
        return reverse("cms:media_detail") + f"?mid={self.pk}"


class PhotoCategory(LegacyIdModel):
    """Album inside a gallery section."""

    category = models.ForeignKey(Category, db_column="catid", db_constraint=False,
                                 on_delete=models.DO_NOTHING, related_name="albums")
    title = models.CharField(max_length=1000)
    parent = models.IntegerField(default=0)
    published = models.CharField(max_length=200, choices=YES_NO, default=YES)
    priority = models.IntegerField(default=1)
    link = models.CharField(max_length=1000, blank=True, null=True, editable=False)
    thumb_link = models.CharField(max_length=1000, blank=True, null=True, editable=False)
    caption = models.CharField(max_length=200, blank=True, null=True)
    image = models.TextField(blank=True, null=True, editable=False)
    display = models.CharField(max_length=200, blank=True, null=True, editable=False)

    class Meta:
        db_table = "cat_know"
        ordering = ["-priority", "title"]
        verbose_name = "photo album"

    def __str__(self):
        return self.title


class Photo(LegacyIdModel):
    category = models.ForeignKey(Category, db_column="catid", db_constraint=False,
                                 on_delete=models.DO_NOTHING, related_name="photos")
    photocatid = models.IntegerField("album id", default=0)
    language = models.ForeignKey(Language, db_column="language_id", db_constraint=False,
                                 on_delete=models.DO_NOTHING)
    large_link = models.CharField("image path / URL", max_length=1000,
                                  help_text="e.g. /upload/media/CSR/Slide2.JPG")
    caption = models.CharField(max_length=1000, blank=True, null=True)
    priority = models.IntegerField(default=0)
    status = models.IntegerField(default=1, choices=[(1, "Shown"), (0, "Hidden"), (2, "Hidden")])
    image = models.CharField(max_length=100, blank=True, null=True, editable=False)
    catname = models.CharField(max_length=10000, blank=True, null=True, editable=False)

    class Meta:
        db_table = "photogallery"
        ordering = ["-priority", "-id"]

    def __str__(self):
        return self.caption or self.large_link

    @property
    def image_url(self):
        return local_url(self.large_link)


class JobPosition(LegacyIdModel):
    category = models.ForeignKey(Category, db_column="catid", db_constraint=False,
                                 on_delete=models.DO_NOTHING, related_name="positions")
    language = models.ForeignKey(Language, db_column="language_id", db_constraint=False,
                                 on_delete=models.DO_NOTHING)
    position = models.TextField()
    pcode = models.CharField("job code", max_length=200, blank=True, null=True)
    location = models.TextField(blank=True, null=True)
    qualification = models.TextField(blank=True, null=True)
    experience = models.TextField(blank=True, null=True)
    responsibility = models.TextField(blank=True, null=True)
    priority = models.IntegerField(default=0)
    status = models.IntegerField(default=1, choices=ON_OFF)

    class Meta:
        db_table = "positionat"
        ordering = ["-priority", "id"]
        verbose_name = "job opening"

    def __str__(self):
        return self.position


class UnclaimedDividend(LegacyIdModel):
    folio = models.TextField(db_index=True)
    fname = models.TextField("first name", blank=True, null=True)
    mname = models.TextField("middle name", blank=True, null=True)
    lname = models.TextField("last name", blank=True, null=True)
    gfname = models.TextField("father/husband first name", blank=True, null=True)
    gmname = models.TextField("father/husband middle name", blank=True, null=True)
    glname = models.TextField("father/husband last name", blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    country = models.TextField(blank=True, null=True)
    state = models.TextField(blank=True, null=True)
    district = models.TextField(blank=True, null=True)
    pin = models.TextField("pin code", blank=True, null=True)
    invt = models.TextField("investment type", blank=True, null=True)
    adue = models.TextField("amount due (Rs.)", blank=True, null=True)
    subday = models.IntegerField(blank=True, null=True)
    submonth = models.IntegerField(blank=True, null=True)
    subyear = models.IntegerField(blank=True, null=True)

    class Meta:
        db_table = "dividend"
        ordering = ["folio"]

    def __str__(self):
        return f"{self.folio} - {self.fname or ''} {self.lname or ''}".strip()

    @property
    def transfer_date(self):
        if self.subyear and self.submonth and self.subday:
            return f"{self.subday:02d}-{self.submonth:02d}-{self.subyear}"
        return ""


class LegacyJobApplication(models.Model):
    """Applications received by the old PHP site (read-only in the admin)."""

    id = models.IntegerField(primary_key=True)
    position = models.TextField(blank=True, null=True)
    poscode = models.TextField(blank=True, null=True)
    name = models.TextField(blank=True, null=True)
    bdate = models.TextField("date of birth", blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    contact = models.TextField(blank=True, null=True)
    mob = models.TextField("mobile", blank=True, null=True)
    location = models.TextField(blank=True, null=True)
    qualification = models.TextField(blank=True, null=True)
    experience = models.TextField(blank=True, null=True)
    appdate = models.DateTimeField("applied on", blank=True, null=True)
    image = models.TextField("resume file", blank=True, null=True)

    class Meta:
        db_table = "apply"
        ordering = ["-appdate", "-id"]
        verbose_name = "job application (old site)"
        verbose_name_plural = "job applications (old site)"

    def __str__(self):
        return f"{self.name} - {self.position}"

    @property
    def resume_url(self):
        return media_url("apply", self.image)


# =========================================================== new tables (web_*)
class CategoryAlias(models.Model):
    """Extra address that redirects to a section (old links, alternate spellings)."""

    slug = models.CharField(max_length=200, unique=True)
    category = models.ForeignKey(Category, db_constraint=False, on_delete=models.DO_NOTHING,
                                 related_name="aliases")

    class Meta:
        db_table = "web_category_alias"
        verbose_name_plural = "section aliases"

    def __str__(self):
        return f"/{self.slug}"


class DividendStatement(models.Model):
    """Downloadable statements listed on the 'unclaimed dividends' page."""

    title = models.CharField(max_length=300)
    file = models.FileField(upload_to="shareholding_pattern/")
    priority = models.IntegerField(default=0)
    enabled = models.BooleanField(default=True)

    class Meta:
        db_table = "web_dividend_statement"
        ordering = ["-priority", "-id"]

    def __str__(self):
        return self.title
