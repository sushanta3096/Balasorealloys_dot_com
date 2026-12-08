"""
Read-only report on the configured database: connection, schema, privileges,
and how the existing tables compare with what this application expects.

    python manage.py db_check
    python manage.py db_check --create-schema    # (only) create the schema if missing
"""
from django.apps import apps
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import connection


class Command(BaseCommand):
    help = "Check the database connection and compare the schema with the app's models."

    def add_arguments(self, parser):
        parser.add_argument("--create-schema", action="store_true",
                            help="Create the DB_SCHEMA schema if it does not exist (needs CREATE privilege).")

    def handle(self, *args, create_schema=False, **opts):
        out = self.stdout
        try:
            connection.ensure_connection()
        except Exception as exc:
            raise CommandError(f"Cannot connect: {type(exc).__name__}: {exc}")

        if connection.vendor != "postgresql":
            out.write(self.style.WARNING(f"Database engine is {connection.vendor}, not PostgreSQL."))
            return

        schema = settings.DB_SCHEMA
        with connection.cursor() as cur:
            cur.execute("SELECT version(), current_database(), current_user, current_setting('search_path')")
            version, db, user, path = cur.fetchone()
            out.write(f"Server      : {version.split(',')[0]}")
            out.write(f"Database    : {db}   user: {user}")
            out.write(f"search_path : {path}")

            cur.execute("SELECT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = %s)", [schema])
            exists = cur.fetchone()[0]
            if not exists:
                if create_schema:
                    cur.execute(f'CREATE SCHEMA "{schema.replace(chr(34), chr(34) * 2)}"')
                    out.write(self.style.SUCCESS(f"Schema '{schema}' created."))
                else:
                    out.write(self.style.ERROR(
                        f"Schema '{schema}' does not exist (run with --create-schema to create it)."))
                    return

            cur.execute("SELECT has_schema_privilege(%s, 'USAGE'), has_schema_privilege(%s, 'CREATE')",
                        [schema, schema])
            usage, create = cur.fetchone()
            out.write(f"Schema      : '{schema}'  USAGE={usage}  CREATE={create}")

            cur.execute(
                """SELECT c.relname, COALESCE(s.n_live_tup, 0)
                     FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
                     LEFT JOIN pg_stat_user_tables s ON s.relid = c.oid
                    WHERE n.nspname = %s AND c.relkind IN ('r', 'p', 'v') ORDER BY 1""",
                [schema],
            )
            existing = dict(cur.fetchall())

            cur.execute(
                "SELECT table_name, column_name FROM information_schema.columns WHERE table_schema = %s",
                [schema],
            )
            columns = {}
            for table, column in cur.fetchall():
                columns.setdefault(table, set()).add(column)

        out.write(f"\nTables already in '{schema}': {len(existing)}")
        for name, rows in existing.items():
            out.write(f"  {name:<40} ~{rows} rows")

        out.write("\nApplication tables:")
        missing, mismatched = 0, 0
        for model in apps.get_models():
            table = model._meta.db_table
            wanted = {f.column for f in model._meta.local_concrete_fields}
            if table not in existing:
                missing += 1
                out.write(f"  [missing]  {table}")
                continue
            lacking = sorted(wanted - columns.get(table, set()))
            if lacking:
                mismatched += 1
                out.write(self.style.WARNING(f"  [differs]  {table}: missing columns {', '.join(lacking)}"))
            else:
                out.write(self.style.SUCCESS(f"  [ok]       {table}"))

        out.write("")
        cur_applied = set()
        if "django_migrations" in existing:
            with connection.cursor() as cur:
                cur.execute("SELECT app || '.' || name FROM django_migrations")
                cur_applied = {r[0] for r in cur.fetchall()}
        if mismatched:
            out.write(self.style.ERROR(
                f"{mismatched} table(s) differ from the models - fix the models before migrating."))
        elif "cms.0001_initial" not in cur_applied and "categories" in existing:
            out.write("Legacy tables are present and match. Next steps:")
            out.write("  python manage.py migrate cms 0001 --fake   # record legacy tables as existing")
            out.write("  python manage.py migrate                   # create only the new web_/auth/django tables")
        elif missing:
            out.write(f"{missing} table(s) missing: `python manage.py migrate` will create them.")
        else:
            out.write(self.style.SUCCESS("All application tables are present."))
