#!/bin/sh
set -e

# Generates /etc/nginx/.htpasswd from env vars at container start, so the
# basic-auth credentials are never baked into the image — set
# ADMIN_BASIC_USER / ADMIN_BASIC_PASSWORD in this service's env_file.
# Runs automatically: the official nginx image executes every script in
# /docker-entrypoint.d/ before nginx itself starts.
if [ -z "$ADMIN_BASIC_USER" ] || [ -z "$ADMIN_BASIC_PASSWORD" ]; then
  echo "ERROR: ADMIN_BASIC_USER and ADMIN_BASIC_PASSWORD must both be set." >&2
  exit 1
fi

htpasswd -cb /etc/nginx/.htpasswd "$ADMIN_BASIC_USER" "$ADMIN_BASIC_PASSWORD"
