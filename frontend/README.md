# Balasore Alloys website — Next.js frontend

Next.js 16 (App Router) + React 19 + Tailwind CSS 4. All content comes from the Django backend's
JSON API (`backend/api`), which reads the CMS tables in PostgreSQL schema `balasore_cms`.

## Run

```powershell
# 1. backend (another terminal)
cd ..\backend; .venv\Scripts\python manage.py runserver 127.0.0.1:8000

# 2. frontend
npm install
copy .env.example .env.local     # BACKEND_URL, NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_GA_ID
npm run dev                      # http://localhost:3000
```

Production: `npm run build` then `npm run start` (port 3000, or `-p <port>`), behind IIS/nginx with HTTPS.
Set `NEXT_PUBLIC_SITE_URL` to the public address before building (used in sitemap.xml and canonical links).

## How it fits together

* **Same origin.** `next.config.ts` proxies `/api/*`, `/wadmin/*` (Django admin), `/static/*` (admin assets),
  `/upload/*` (uploaded files) and old `*.php` addresses to `BACKEND_URL`. Browsers only talk to the Next.js
  address, so the session captcha and CSRF cookie of the forms work without CORS.
* **Caching.** Server components fetch the API with a 60-second revalidate, so edits made in the admin appear
  within about a minute. The header/menu and home page still render if the API is down.
* **Pages.** `app/[slug]` renders any CMS section by its address (`/Profile`, `/Current-News`, `/CSR`…) and picks the
  layout from the section's page type: content page, dated news (year filter + pages), list, photo gallery, careers.
  Old aliases (`/Location`, `/Environment-Policy`…) redirect permanently, as defined in the admin.
* **Forms** (`components/DynamicForm.tsx`) load their fields from `/api/forms/<key>` in the browser and post back to
  it; validation, storage and e-mail stay in Django.

| Route | Content |
|---|---|
| `/` | home: slider, news & events, facilities, profile, CSR |
| `/<Section-Title>` | CMS section |
| `/media/<id>` | one news/event item (old `/details?mid=`) |
| `/search`, `/site-map`, `/sitemap.xml`, `/robots.txt` | search and SEO |
| `/shareholder`, `/shareholder-due` | unclaimed dividend statements, folio search |
| `/enquiry`, `/customer-connect` | Balasore Connect promo, key account managers |
| `/enquiry-feedback`, `/product-enquiry`, `/customer-feedback`, `/vendor-registration`, `/vendor-offer-raw-materials`, `/vendor-offer-consumables`, `/career-apply` | forms |
| `/disclaimer`, `/privacy-policy` | static text |
