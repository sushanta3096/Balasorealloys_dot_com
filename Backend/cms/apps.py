from django.apps import AppConfig
from django.conf import settings
from django.db.backends.signals import connection_created


def set_search_path(sender, connection, **kwargs):
    """Point every PostgreSQL connection at the configured schema."""
    if connection.vendor != "postgresql":
        return
    schema = getattr(settings, "DB_SCHEMA", "") or "public"
    quoted = '"' + schema.replace('"', '""') + '"'
    with connection.cursor() as cursor:
        cursor.execute(f"SET search_path TO {quoted}")  # only this schema: the server is shared


class CmsConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "cms"
    verbose_name = "Website content"

    def ready(self):
        connection_created.connect(set_search_path, dispatch_uid="cms_set_search_path")
