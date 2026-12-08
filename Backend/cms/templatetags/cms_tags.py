from django import template
from django.utils.html import format_html

register = template.Library()


@register.filter
def ordinal_date(value):
    """5 -> '5th April 2013' style used by the legacy site."""
    if not value:
        return ""
    day = value.day
    suffix = "th" if 11 <= day % 100 <= 13 else {1: "st", 2: "nd", 3: "rd"}.get(day % 10, "th")
    return f"{day}{suffix} {value:%B} {value.year}"


@register.simple_tag(takes_context=True)
def section_name(context, category):
    names = context.get("cms_names")
    if names is not None:
        return names.get(category.pk) or category.title.strip()
    return category.display_name(context.get("cms_language"))


@register.simple_tag
def page_banner(category, width=1400, height=247):
    url = category.banner_url if category else ""
    if url:
        return format_html('<img src="{}" alt="" width="{}" height="{}" />', url, width, height)
    return ""


@register.simple_tag(takes_context=True)
def querystring(context, **kwargs):
    """Current GET params with overrides, e.g. {% querystring page=3 %}."""
    params = context["request"].GET.copy()
    for key, value in kwargs.items():
        if value in (None, ""):
            params.pop(key, None)
        else:
            params[key] = value
    encoded = params.urlencode()
    return f"?{encoded}" if encoded else "?"
