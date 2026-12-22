# Production image for the Balasore Alloys frontend (Next.js 16, App Router, SSR).
# Built and run via ../docker-compose.yml — not meant to be built standalone.
#
# Unlike the Finance Automation frontend (a Vite SPA, served as static files by nginx
# inside its own container), this app renders on the server: it fetches the Django API in
# server components and revalidates pages on demand, so it needs a live Node process. nginx
# therefore sits in FRONT of this container as a separate service rather than inside it —
# see ../deploy/nginx/container/balasorealloys.conf.

# ----------------------------------------------------------------- build stage
FROM node:22-alpine AS build
WORKDIR /app

# Next.js' own Docker guidance for the alpine images: some of its prebuilt native binaries
# are glibc-linked and fail to load against musl without this shim.
RUN apk add --no-cache libc6-compat

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Values that next build bakes in and CANNOT be changed by the runtime environment:
#
#   BACKEND_URL           next.config.ts builds its rewrites() from it, and Next evaluates
#                         rewrites at BUILD time into routes-manifest.json. Setting it only
#                         in docker-compose would silently leave the old default
#                         (127.0.0.1:8000) compiled into the image.
#   NEXT_PUBLIC_SITE_URL  inlined wherever lib/html.ts' SITE_URL is used (canonical URLs,
#                         sitemap.xml, metadata).
#   NEXT_PUBLIC_GA_ID     inlined into the GA snippet in app/layout.tsx.
#
# Rebuild the image after changing any of them — docker compose up -d --build.
ARG BACKEND_URL=http://127.0.0.1:8107
ARG NEXT_PUBLIC_SITE_URL=https://www.balasorealloys.com
ARG NEXT_PUBLIC_GA_ID=
ENV BACKEND_URL=$BACKEND_URL \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_GA_ID=$NEXT_PUBLIC_GA_ID \
    NEXT_OUTPUT=standalone \
    NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# --------------------------------------------------------------- runtime stage
FROM node:22-alpine AS runtime
WORKDIR /app

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1

# The standalone bundle carries its own trimmed node_modules and server.js, so this stage
# runs no npm install at all and never ships the dev toolchain (typescript, eslint,
# tailwind) that only the build stage needed.
COPY --from=build /app/.next/standalone ./
# Static assets are deliberately left out of the standalone bundle by Next and have to be
# copied beside it: .next/static holds the hashed JS/CSS chunks, public/ the images and the
# Google site-verification file.
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

# Runs as the image's built-in unprivileged user; nothing here is written at runtime.
USER node

# Read by the standalone server.js. Bound to loopback only: nginx (also on the host network
# stack — see ../docker-compose.yml) is the sole thing that talks to it, and the public port
# for this site is 3079, which nginx owns.
ENV HOSTNAME=127.0.0.1 \
    PORT=3180

EXPOSE 3180

CMD ["node", "server.js"]
