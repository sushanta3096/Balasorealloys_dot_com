# Deploying the Balasore Alloys website (192.168.10.29)

Written for: whoever runs the deployment on the server — operations/IT, not necessarily the
people who wrote the app.

Three containers, started by one `docker compose up`:

| Container | What it is | Port on 192.168.10.29 |
|---|---|---|
| `balasorealloys-nginx` | nginx — the public entry point; routes between the other two and serves uploaded files off disk | **3079** |
| `balasorealloys-backend` | Django 5.2 under waitress — API, admin, uploads, legacy `.php` redirects | **8107** |
| `balasorealloys-frontend` | Next.js 16 (SSR, standalone build) — the public website | 3180, loopback only |

- Website: <https://www.balasorealloys.com> (the bare `balasorealloys.com`, the old `.in` and plain http redirect here; www because the office network uses the bare name, see the host nginx file)
- Admin: <https://www.balasorealloys.com/wadmin/>
- Backend direct (debugging only): <http://192.168.10.29:8107>

The PostgreSQL database is **not** part of this stack. It stays on the shared dev server
(`192.168.10.30`, database `devappdb`, schema `balasore_cms`), reached with the credentials
in `Backend/.env`.

The server has GPUs, but nothing here uses them — a Django site and a Next.js renderer are
CPU-only, so there is no nvidia runtime or CUDA image involved.

## Files this adds

```
docker-compose.yml                            the stack
.env.deploy.example                           template for the compose .env (REVALIDATE_SECRET)
Backend/Dockerfile, Backend/.dockerignore     Django image
frontend/Dockerfile, frontend/.dockerignore   Next.js image
deploy/nginx/container/balasorealloys.conf    the container nginx site (port 3079)
deploy/nginx/container/proxy_headers.inc      shared proxy headers, included per location
deploy.sh                                     pull, rebuild, and reload nginx (every update)
deploy/nginx/balasorealloys.com.host.conf     host-level site: balasorealloys.com + TLS
```

One line was also added to `frontend/next.config.ts`: `output: "standalone"` when
`NEXT_OUTPUT=standalone`, which only the Docker build sets. Local `npm run dev` and
`npm start` behave exactly as before.

## First run on the server

```bash
cd /path/to/balasorealloys

# 1. Backend secrets — not in git, never baked into an image.
cp Backend/.env.example Backend/.env
#    Check DB_SCHEMA reads balasore_cms with an UNDERSCORE — a wrong spelling does not
#    error, it just makes every table look missing.
#    Fill in DJANGO_SECRET_KEY, DB_HOST/DB_NAME/DB_USER/DB_PASSWORD, DB_SCHEMA=balasore_cms,
#    REVALIDATE_SECRET. Leave DJANGO_DEBUG/ALLOWED_HOSTS alone — docker-compose.yml
#    overrides those with production values regardless of what the file says.

# 2. The compose .env, for the refresh-after-save secret.
cp .env.deploy.example .env
#    Paste in the SAME REVALIDATE_SECRET as Backend/.env.

# 3. Build and start.
docker compose up -d --build

# 4. Check what the database already holds — read-only, changes nothing.
docker compose exec backend python manage.py db_check

# 5. Set up the schema, when ready. The containers never do this automatically, and the
#    order matters: this app READS the existing legacy content tables, so 0001 is faked
#    rather than applied (it describes tables that are already there). A plain `migrate`
#    on its own would try to create them and fail. See Backend/README.md.
docker compose exec backend python manage.py migrate cms 0001 --fake
docker compose exec backend python manage.py migrate
docker compose exec backend python manage.py setup_aliases
docker compose exec backend python manage.py createsuperuser
```

Check it:

```bash
docker compose ps
docker compose logs -f backend
curl -I https://www.balasorealloys.com/
curl -I -H "X-Forwarded-Proto: https" http://192.168.10.29:3079/   # container nginx, bypassing TLS
curl -I http://192.168.10.29:8107/wadmin/
```

## Day-to-day

```bash
docker compose up -d --build        # deploy a new version
docker compose restart backend      # after editing Backend/.env
docker compose logs -f nginx
docker compose down                 # stop
```

Uploaded files live in `./upload` on the host and are bind-mounted into both the backend
(read-write, `/app/upload`) and nginx (read-only, `/srv/upload`) — back up that folder, not
a Docker volume. Django error logs land in `Backend/logs/errors.log`.

## Things worth knowing before you change something

**Host networking.** All three services run with `network_mode: host`, as Finance
Automation does on this same server, and for the same reason: a bridge network there hit a
Docker/kernel-level problem where return traffic for outbound connections (to a corporate
database) never came back through the bridge. This stack makes exactly that kind of
connection — Django to PostgreSQL on 192.168.10.30. Consequences: `ports:` does nothing
here, each service binds its own final port, and the services address each other as
`127.0.0.1`, never by service name.

**Three values are compiled into the frontend image, not read at runtime:** `BACKEND_URL`
(Next evaluates `rewrites()` at build time), `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_GA_ID`.
They are `build.args` in `docker-compose.yml`. Changing any of them needs
`docker compose up -d --build frontend` — a restart alone will not pick them up. Setting
the Google Analytics id is the common case: fill in `NEXT_PUBLIC_GA_ID` (a `G-XXXXXXXXXX`
id; the old `UA-81721021-1` tag stopped working in 2023) and rebuild.

**`environment:` beats `Backend/.env`.** `config/settings.py` loads the `.env` file with
python-dotenv, which does not override variables already in the environment. That is why
`DJANGO_DEBUG=False`, the allowed hosts and the CSRF origins are set in `docker-compose.yml`
— the deployed stack runs with those whatever the server's `.env` happens to say. Secrets
stay in `.env` and only there.

**Port 3079 is nginx, not Next.js.** Next.js binds `127.0.0.1:3180` and is not reachable
from outside the server. If 3180 is already taken on this host (it runs 30+ other compose
projects), change `PORT` in the frontend service and the `proxy_pass` target in
`deploy/nginx/container/balasorealloys.conf` together.

**Domain and HTTPS: https://www.balasorealloys.com.** `deploy/nginx/balasorealloys.com.host.conf`
is a host-level nginx site that terminates TLS and forwards everything to `127.0.0.1:3079`;
install it on the server as its header explains (DNS for both names, and a certificate
covering `balasorealloys.com` and `www.balasorealloys.com`). It is not part of the Docker
build. `docker-compose.yml` is already set for the domain: `DJANGO_SECURE: "True"`, the
domain in `DJANGO_ALLOWED_HOSTS`, the `https://` origins in `DJANGO_CSRF_TRUSTED_ORIGINS`,
`FRONTEND_ORIGINS` and `FRONTEND_URL`, and the https `NEXT_PUBLIC_SITE_URL` (rebuild the
frontend after changing it). With `DJANGO_SECURE` on, the bare `http://192.168.10.29:3079`
address redirects to https and no longer works on its own: use the domain.

## Not verified

These files have not been built or run — this machine has no Docker. The first
`docker compose up -d --build` on the server is the first real test of them.
