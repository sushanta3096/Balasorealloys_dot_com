# Shared proxy headers, included by every location in balasorealloys.conf.
# Named .inc, not .conf, so the image does not auto-include it at http level.
#
# X-Forwarded-Proto matters to Django: with DJANGO_SECURE=True, settings.py trusts it via
# SECURE_PROXY_SSL_HEADER to decide whether the original request was already HTTPS —
# without it Django would redirect in a loop behind a TLS terminator. $forwarded_proto
# (mapped in balasorealloys.conf) passes on the host nginx's "https" instead of this
# container's own $scheme, which is always "http".
proxy_set_header Host              $host;
proxy_set_header X-Real-IP         $remote_addr;
proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
proxy_set_header X-Forwarded-Proto $forwarded_proto;
proxy_set_header X-Forwarded-Host  $host;
