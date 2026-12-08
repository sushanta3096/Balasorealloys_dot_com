# Production image for the Balasore Alloys backend (Django 5.2 + waitress).
# Built and run via ../docker-compose.yml — not meant to be built standalone.
#
# python:3.12-slim, not 3.13/3.14: psycopg[binary] ships prebuilt wheels well ahead of the
# newest CPython releases, so 3.12 keeps the build to a plain wheel install with no
# libpq/gcc toolchain in the image at all.
FROM python:3.12-slim

# PYTHONUNBUFFERED: Django's console log handler must reach `docker logs` immediately
# instead of sitting in a pipe buffer.
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# psycopg[binary] bundles its own libpq, and whitenoise/waitress/django-tinymce are pure
# Python — so no apt build-essential/libpq-dev layer is needed here.
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY manage.py serve.py ./
COPY config ./config
COPY cms ./cms
COPY api ./api
COPY enquiries ./enquiries
COPY web ./web

# Collect admin + TinyMCE + legacy site assets into /app/staticfiles at build time, so the
# running container never writes them and whitenoise can serve them straight away.
#
# DJANGO_DEBUG=False picks whitenoise's CompressedStaticFilesStorage (the DEBUG branch in
# config/settings.py falls back to the plain, uncompressed one), and that same branch makes
# DJANGO_SECRET_KEY mandatory — hence the throwaway key below. It is used ONLY by this
# build step: the real key arrives at runtime from the bind-mounted /app/.env, and no part
# of it is baked into the image.
#
# collectstatic touches no database, so the Postgres server at DB_HOST is not contacted
# during the build.
RUN DJANGO_DEBUG=False \
    DJANGO_SECRET_KEY=build-time-only-not-used-at-runtime \
    python manage.py collectstatic --noinput --clear

# Uploaded files (news images, banners, gallery, resumes) and the rotating error log are
# bind-mounted from the host in docker-compose.yml; create the mount points so the paths
# exist even if a mount is left out.
RUN mkdir -p /app/upload /app/logs

EXPOSE 8107

# serve.py runs Django under waitress (same entry point as the bare-metal deployment) and
# reads APP_HOST/APP_PORT/APP_THREADS from the environment — see docker-compose.yml.
CMD ["python", "serve.py"]
