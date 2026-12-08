"""
Create the extra addresses that the old IIS rewrite rules (web.config) and the
footer used but that do not match a section title. Writes only to the new
table web_category_alias. Safe to re-run.

    python manage.py setup_aliases
"""
from django.core.management.base import BaseCommand

from cms.models import Category, CategoryAlias

ALIASES = {
    "Environment-Policy": 78,       # footer link; section title is "Environmental Policy"
    "Gallery-Events": 69,           # web.config; section title is "Gallery"
    "Events-Gallery": 69,
    "Photos-CSR": 38,
    "Some-Valued-Customers": 76,    # section title is "Our Valued Customers"
    "Location": 48,                 # section title is "Location-with-Road-Map"
    "Health-Safety-Environment": 37,
    "History-Milestones": 28,
    "Research-Development": 68,
    "Career": 43,
}


class Command(BaseCommand):
    help = "Create legacy URL aliases for sections."

    def handle(self, *args, **opts):
        made = 0
        for slug, cat_id in ALIASES.items():
            if not Category.objects.filter(pk=cat_id).exists():
                self.stdout.write(self.style.WARNING(f"skip /{slug}: section #{cat_id} not found"))
                continue
            _, created = CategoryAlias.objects.update_or_create(slug=slug, defaults={"category_id": cat_id})
            made += created
        self.stdout.write(self.style.SUCCESS(f"{made} alias(es) created, {len(ALIASES) - made} already present/skipped."))
