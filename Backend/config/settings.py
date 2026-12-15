"""
Django settings for the Balasore Alloys website.

Every environment-specific value is read from backend/.env (see .env.example).
"""
import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent          # backend/
PROJECT_DIR = BASE_DIR.parent                              # repo root
WEB_DIR = BASE_DIR / "web"                                 # Django-rendered fallback site (templates + static)
FRONTEND_DIR = PROJECT_DIR / "frontend"                    # Next.js app (separate process)

load_dotenv(BASE_DIR / ".env")


def env(name, default=None):
    return os.environ.get(name, default)


def env_bool(name, default=False):
    return str(env(name, str(default))).strip().lower() in {"1", "true", "yes", "on"}


def env_list(name, default=""):
    return [item.strip() for item in env(name, default).split(",") if item.strip()]


# --------------------------------------------------------------------------- core
SECRET_KEY = env("DJANGO_SECRET_KEY")
DEBUG = env_bool("DJANGO_DEBUG", False)
if not SECRET_KEY:
    if not DEBUG:
        raise RuntimeError("DJANGO_SECRET_KEY must be set in backend/.env when DJANGO_DEBUG is off.")
    SECRET_KEY = "dev-only-insecure-key"

ALLOWED_HOSTS = env_list("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1")
# The Next.js frontend proxies /api, /wadmin and /upload to Django; browsers send its origin.
FRONTEND_ORIGINS = env_list("FRONTEND_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000")
CSRF_TRUSTED_ORIGINS = env_list("DJANGO_CSRF_TRUSTED_ORIGINS", "") + FRONTEND_ORIGINS

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "tinymce",
    "cms",
    "enquiries",
    "api",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "cms.middleware.LanguageMiddleware",
]

ROOT_URLCONF = "config.urls"
WSGI_APPLICATION = "config.wsgi.application"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [WEB_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
                "cms.context_processors.site",
            ],
        },
    },
]

# ----------------------------------------------------------------------- database
# PostgreSQL (dev server) with every table inside the schema named in DB_SCHEMA.
# DB_ENGINE=sqlite exists only for quick local smoke tests without a server.
DB_ENGINE = env("DB_ENGINE", "postgresql").lower()
DB_SCHEMA = env("DB_SCHEMA", "balasore-cms")

if DB_ENGINE == "sqlite":
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / env("SQLITE_NAME", "local.sqlite3"),
        }
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "HOST": env("DB_HOST", "localhost"),
            "PORT": env("DB_PORT", "5432"),
            "NAME": env("DB_NAME", "postgres"),
            "USER": env("DB_USER", "postgres"),
            "PASSWORD": env("DB_PASSWORD", ""),
            # The shared server has few free connection slots. `runserver` starts a thread per request,
            # so persistent connections pile up there: close them after each request when DEBUG is on.
            # (Production with waitress reuses a small, fixed pool of threads, so 60 s is safe.)
            "CONN_MAX_AGE": int(env("DB_CONN_MAX_AGE", "0" if DEBUG else "60")),
            "CONN_HEALTH_CHECKS": True,
            "OPTIONS": {
                "sslmode": env("DB_SSLMODE", "prefer"),
                "connect_timeout": int(env("DB_CONNECT_TIMEOUT", "10")),
            },
        }
    }
# search_path is set per connection in cms.apps (quoted, so "balasore-cms" works).

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

# ------------------------------------------------------------------ i18n / time
LANGUAGE_CODE = "en-us"
TIME_ZONE = "Asia/Kolkata"
USE_I18N = True
USE_TZ = True

# --------------------------------------------------------------- static / media
STATIC_URL = "/static/"
STATICFILES_DIRS = [WEB_DIR / "static"]
STATIC_ROOT = BASE_DIR / "staticfiles"
STORAGES = {
    "default": {"BACKEND": "django.core.files.storage.FileSystemStorage"},
    "staticfiles": {
        "BACKEND": "whitenoise.storage.CompressedStaticFilesStorage"
        if not DEBUG
        else "django.contrib.staticfiles.storage.StaticFilesStorage"
    },
}

# Uploaded files (news images, banners, gallery, resumes ...). Defaults to the
# legacy PHP site's upload/ folder so existing files keep working at /upload/...
MEDIA_ROOT = Path(env("MEDIA_ROOT", str(PROJECT_DIR / "upload"))).resolve()
MEDIA_URL = "/upload/"
# Let Django serve /upload/ and legacy /images/, /css/... paths. Turn off when the
# web server (IIS / nginx) serves those folders directly.
SERVE_MEDIA = env_bool("SERVE_MEDIA", True)

FILE_UPLOAD_MAX_MEMORY_SIZE = 5 * 1024 * 1024
DATA_UPLOAD_MAX_MEMORY_SIZE = 10 * 1024 * 1024
RESUME_MAX_BYTES = int(env("RESUME_MAX_MB", "5")) * 1024 * 1024

# ------------------------------------------------------------------------ email
EMAIL_BACKEND = env("EMAIL_BACKEND", "django.core.mail.backends.console.EmailBackend")
EMAIL_HOST = env("EMAIL_HOST", "localhost")
EMAIL_PORT = int(env("EMAIL_PORT", "587"))
EMAIL_HOST_USER = env("EMAIL_HOST_USER", "")
EMAIL_HOST_PASSWORD = env("EMAIL_HOST_PASSWORD", "")
EMAIL_USE_TLS = env_bool("EMAIL_USE_TLS", True)
EMAIL_USE_SSL = env_bool("EMAIL_USE_SSL", False)
DEFAULT_FROM_EMAIL = env("DEFAULT_FROM_EMAIL", "no-reply@balasorealloys.com")
# Fallback recipients for website forms when none are configured in the admin.
FORM_NOTIFY_EMAILS = env_list("FORM_NOTIFY_EMAILS", "")

# ------------------------------------------------------------------------- site
ADMIN_URL = env("ADMIN_URL", "wadmin/").strip("/") + "/"
GOOGLE_ANALYTICS_ID = env("GOOGLE_ANALYTICS_ID", "")
ZOPIM_KEY = env("ZOPIM_KEY", "")

# ---------------------------------------------------------------- page editor
# Public website (Next.js) address: "View on site" links and instant refresh after edits.
FRONTEND_URL = env("FRONTEND_URL", FRONTEND_ORIGINS[0] if FRONTEND_ORIGINS else "").rstrip("/")
# Where Django sends the refresh call: the Next.js server directly, when the public address is
# not reachable from the server itself (domain behind NAT/TLS). Defaults to FRONTEND_URL.
FRONTEND_INTERNAL_URL = env("FRONTEND_INTERNAL_URL", FRONTEND_URL).rstrip("/")
# Shared secret with frontend/.env.local REVALIDATE_SECRET. Empty = pages refresh within 60 s on their own.
REVALIDATE_SECRET = env("REVALIDATE_SECRET", "")
EDITOR_UPLOAD_MAX_BYTES = int(env("EDITOR_UPLOAD_MAX_MB", "25")) * 1024 * 1024

TINYMCE_EXTRA_MEDIA = {"js": ["cms/editor.js"]}
TINYMCE_DEFAULT_CONFIG = {
    "license_key": "gpl",                     # self-hosted TinyMCE (GPL), no cloud key needed
    "height": 620,
    "menubar": "edit view insert format table tools",
    "plugins": "advlist autolink lists link image media table code fullscreen preview searchreplace "
               "visualblocks charmap anchor wordcount",
    "toolbar": "undo redo | blocks | bold italic underline forecolor backcolor | alignleft aligncenter "
               "alignright alignjustify | bullist numlist outdent indent | link image media table | "
               "removeformat | code fullscreen preview",
    "promotion": False,
    "branding": False,
    # Keep links exactly as written: the old CMS HTML uses "upload/..." paths relative to the site root.
    "document_base_url": "/",
    "convert_urls": False,
    "relative_urls": False,
    "remove_script_host": True,
    "entity_encoding": "raw",
    # Do not strip the legacy markup (inline styles, tables, iframes for maps/videos).
    "extended_valid_elements": "*[*]",
    "valid_children": "+body[style]",
    # Uploads go to upload/editor/YYYY/MM/ through /wadmin/editor-upload/ (see cms/static/cms/editor.js).
    "images_upload_handler": "balUploadImage",
    "file_picker_callback": "balFilePicker",
    "file_picker_types": "file image media",
    "automatic_uploads": True,
    "image_advtab": True,
    "table_default_attributes": {"border": "1"},
    "content_style": "body{font-family:'Segoe UI',Arial,sans-serif;font-size:15px;line-height:1.6;color:#1e293b;"
                     "max-width:960px;margin:1rem auto}img{max-width:100%;height:auto}"
                     "table{border-collapse:collapse}td,th{border:1px solid #cbd5e1;padding:4px 8px}",
}

# ---------------------------------------------------------------------- security
SESSION_COOKIE_HTTPONLY = True
SECURE_CONTENT_TYPE_NOSNIFF = True
X_FRAME_OPTIONS = "SAMEORIGIN"          # media detail pages open in a same-site popup frame
if env_bool("DJANGO_SECURE", False):
    SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
    SECURE_SSL_REDIRECT = True
    SESSION_COOKIE_SECURE = True
    CSRF_COOKIE_SECURE = True
    SECURE_HSTS_SECONDS = 31536000

LOG_DIR = BASE_DIR / "logs"
LOG_DIR.mkdir(exist_ok=True)
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "formatters": {"full": {"format": "%(asctime)s %(levelname)s %(name)s: %(message)s"}},
    "handlers": {
        "console": {"class": "logging.StreamHandler"},
        # every server error (500) with its traceback, kept for diagnosis
        "errors": {"class": "logging.handlers.RotatingFileHandler", "filename": LOG_DIR / "errors.log",
                   "maxBytes": 5 * 1024 * 1024, "backupCount": 3, "level": "ERROR", "formatter": "full",
                   "encoding": "utf-8"},
    },
    "root": {"handlers": ["console", "errors"], "level": env("LOG_LEVEL", "INFO")},
}
