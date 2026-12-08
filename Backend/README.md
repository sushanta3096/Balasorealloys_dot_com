# Balasore Alloys website — Django (Python) version

Replaces the legacy PHP 5.2 / MySQL / ionCube site. It reads the **existing content tables
in PostgreSQL schema `balasore_cms`** as they are, so there is no content migration.

```
balasorealloys/
├── backend/            Django project (this folder): database, admin, JSON API
│   ├── .env            settings and secrets (never commit) - template: .env.example
│   ├── config/         settings, urls, wsgi
│   ├── api/            JSON API used by the Next.js frontend (/api/...)
│   ├── cms/            sections, pages, media, gallery, careers, dividends, admin, search
│   ├── enquiries/      website forms (job application, vendor, customer, feedback)
│   ├── web/            older Django-rendered pages (templates + static); fallback only
│   └── serve.py        production server (waitress, Windows/Linux)
├── frontend/           Next.js 16 + React 19 + Tailwind website (see frontend/README.md)
└── upload/             existing uploaded files (served at /upload/...; not copied)
```

## Setup

```powershell
cd backend
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
copy .env.example .env        # then fill in DB_*, DJANGO_SECRET_KEY, email
```

`DB_SCHEMA` must be **`balasore_cms`** (with an underscore). The connection's `search_path` is set
to that schema only, because the server is shared with other application schemas.

## First run against the existing database

```powershell
.venv\Scripts\python manage.py db_check                # read-only report: tables, columns, next steps
.venv\Scripts\python manage.py migrate cms 0001 --fake  # legacy tables already exist: record, don't create
.venv\Scripts\python manage.py migrate                  # creates ONLY new tables: web_*, auth_*, django_*
.venv\Scripts\python manage.py setup_aliases            # old URLs that differ from section titles
.venv\Scripts\python manage.py createsuperuser          # admin login
```

Nothing in the existing legacy tables is altered by these commands. New rows written by the
admin get `max(id)+1` ids, because the legacy tables have no id sequence.

## Run

The public website is the Next.js app in `frontend/` (port 3000). It proxies `/api`, `/wadmin`,
`/static`, `/upload` and old `*.php` addresses to this Django server, so visitors use one address.
Django on its own (port 8000) still renders the older template pages as a fallback.

* Development: `.venv\Scripts\python manage.py runserver` → http://127.0.0.1:8000, admin at `/wadmin/`
* With the frontend: start Django as above, then in `frontend/` run `npm run dev` → http://localhost:3000
  (admin at http://localhost:3000/wadmin/). Set `FRONTEND_ORIGINS` in `.env` to the public site address(es)
  in production so form CSRF checks accept them.
* Production: set `DJANGO_DEBUG=False`, `DJANGO_ALLOWED_HOSTS`, `DJANGO_SECURE=True` (behind HTTPS), then
  `manage.py collectstatic` and `python serve.py` (port `APP_PORT`, default 8000) behind IIS/nginx.
  Let the web server serve `/upload/` directly and set `SERVE_MEDIA=False`.

## How pages map to the old site

| Old PHP | New |
|---|---|
| `webpage2.php?catid=24`, rewrite `/Profile` | `/Profile` (address = section title, as before) |
| `media.php`, `media_without_date2.php`, `gallery2.php`, `career2.php` | same `/<Section-Title>` address, by page type |
| `details.php?mid=` | `/details?mid=` (popup) |
| `enquiry.php`, `customer_enquiry_products.php`, `vendor_*.php`, `customer-feedback.php`, `career_apply.php` | `/enquiry`, `/customer-connect`, `/vendor-…`, `/customer-feedback`, `/career-apply` |
| `search.php` (Sphider) | `/search` (searches page and media text directly) |
| `wAdmin/` | `/wadmin/` (Django admin) |

Old `.php` addresses return permanent (301) redirects. Section visibility in the menu still follows
`categories.published` ('yes'/'no'). As on the old site, a hidden section still opens by its address.

## Editing pages in the admin

* **Page contents** lists one row per page: its *live* version. Use the *section* filter or the search box
  (section title or words in the text). *All versions (history)* shows older versions.
* Pages are edited in a rich-text editor (TinyMCE, self-hosted). Its toolbar has *Upload* for images and
  *Browse* in the link dialog for PDFs and documents. Files go to `upload/editor/YYYY/MM/`. Use the
  `<>` (source code) button to edit the HTML directly.
* Saving never overwrites: it adds a new version (v+1) and the old one stays as history. To undo, open an
  older version and save it.
* *View on site* (on every page, news item and section) opens the page on the public website (`FRONTEND_URL`).
* Instant refresh: set the same `REVALIDATE_SECRET` in `backend/.env` and `frontend/.env.local`, and the
  website updates as soon as you save. Without it, changes appear within 60 seconds.
* *Sections* has an *Edit text* link next to each content page.

## Website forms

Every submission is stored (`web_*` tables, visible in the admin with CSV export) and e-mailed to the
recipients set in the admin under *Form recipients*, or to `FORM_NOTIFY_EMAILS`. A simple arithmetic
check plus a hidden honeypot field replace the old image captcha. Resumes go to `upload/apply/YYYY/MM/`.
Applications from the old site (`apply` table) are listed read-only in the admin.

## Local development without the server

```powershell
$env:DB_ENGINE="sqlite"; .venv\Scripts\python manage.py migrate; .venv\Scripts\python manage.py seed_sections
```
`seed_sections` creates a demo menu in an empty database only.
