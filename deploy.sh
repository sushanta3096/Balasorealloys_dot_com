#!/usr/bin/env bash
# Update the live site: pull, rebuild what changed, reload nginx. Run on the server, from
# anywhere:   ~/Balasorealloys_dot_com/deploy.sh
#
# Why the reload: the nginx container reads deploy/nginx/container/ only when it starts or
# reloads, and `docker compose up -d --build` does not restart it (its image never changes).
# Without this, config changes from a pull would sit unused.
set -euo pipefail
cd "$(dirname "$0")"

echo "==> git pull"
git pull --ff-only

echo "==> rebuild and start (only changed services are recreated)"
docker compose up -d --build

echo "==> reload the container nginx"
docker compose exec -T nginx nginx -t
docker compose exec -T nginx nginx -s reload

# The host-level site (TLS for balasorealloys.com) lives outside Docker and is copied by hand.
# Say so when the repo's copy has moved on from the installed one.
HOST_CONF=/etc/nginx/sites-available/balasorealloys
if [ -f "$HOST_CONF" ] && ! cmp -s deploy/nginx/balasorealloys.com.host.conf "$HOST_CONF"; then
  echo
  echo "!!  deploy/nginx/balasorealloys.com.host.conf differs from $HOST_CONF."
  echo "    If the change is wanted:"
  echo "      sudo cp deploy/nginx/balasorealloys.com.host.conf $HOST_CONF && sudo nginx -t && sudo systemctl reload nginx"
fi

# Warm the pre-rendered pages. If the backend was down while they were built, the first
# request serves that copy and refreshes it in the background; take that request here,
# not a visitor. (Each page is fetched twice: the second gets the refreshed copy.)
echo "==> warm the pages"
sleep 5
for path in / /enquiry /enquiry-feedback /customer-connect /customer-feedback /product-enquiry /career-apply \
            /shareholder /shareholder-due /disclaimer /privacy-policy /site-map /vendor-registration \
            /vendor-offer-consumables /vendor-offer-raw-materials /sitemap.xml; do
  for _ in 1 2; do curl -sk -o /dev/null https://127.0.0.1$path -H 'Host: www.balasorealloys.com' || true; done
done

echo
echo "==> check"
docker compose ps
printf 'home      '; curl -sk -o /dev/null -w '%{http_code}\n' https://127.0.0.1/ -H 'Host: www.balasorealloys.com' || true
printf 'menu      '; curl -sk https://127.0.0.1/ -H 'Host: www.balasorealloys.com' | grep -q 'About Us' && echo ok || echo 'MISSING - reload the page once a minute has passed'
printf 'api/site  '; curl -sk -o /dev/null -w '%{http_code}\n' https://127.0.0.1/api/site -H 'Host: www.balasorealloys.com' || true
echo "(both should be 200)"
