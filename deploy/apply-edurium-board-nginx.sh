#!/usr/bin/env bash
set -Eeuo pipefail

site=/etc/nginx/sites-available/younkyeong-nam
snippet=/home/ynam/edurium-dashboard/deploy/nginx-edurium-dashboard.conf
backup="${site}.before-edurium-board-$(date -u +%Y%m%dT%H%M%SZ)"
candidate=$(mktemp)

test -r "$site"
test -r "$snippet"
if grep -q 'location \^~ /dashboard/' "$site"; then
  if ! grep -q 'location = /join' "$site"; then
    cp -a "$site" "$backup"
    sed '/location \^~ \/invite\//i location = /join {\n    proxy_pass http://127.0.0.1:4184;\n    proxy_http_version 1.1;\n    proxy_set_header Host $host;\n    proxy_set_header X-Real-IP $remote_addr;\n    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n    proxy_set_header X-Forwarded-Proto $scheme;\n}\n' "$site" > "$candidate"
    install -m 644 "$candidate" "$site"
    rm -f "$candidate"
    nginx -t
    systemctl reload nginx
    echo "Added public join route. Backup: $backup"
    exit 0
  fi
  if ! grep -q 'location = /join-image.jpg' "$site"; then
    cp -a "$site" "$backup"
    sed '/location \^~ \/invite\//i location = /join-image.jpg {\n    proxy_pass http://127.0.0.1:4184;\n    proxy_http_version 1.1;\n    proxy_set_header Host $host;\n    proxy_set_header X-Real-IP $remote_addr;\n    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n    proxy_set_header X-Forwarded-Proto $scheme;\n}\n' "$site" > "$candidate"
    install -m 644 "$candidate" "$site"
    rm -f "$candidate"
    nginx -t
    systemctl reload nginx
    echo "Added public join image route. Backup: $backup"
    exit 0
  fi
  if grep -q 'access_log /var/log/nginx/edurium-board-invite.access.log;' "$site"; then
    cp -a "$site" "$backup"
    sed 's#access_log /var/log/nginx/edurium-board-invite.access.log;#access_log off;#' "$site" > "$candidate"
    install -m 644 "$candidate" "$site"
    rm -f "$candidate"
    nginx -t
    systemctl reload nginx
    echo "Disabled invitation access logging. Backup: $backup"
  else
    echo 'Dashboard and board Nginx routes are already present; nothing changed.'
  fi
  exit 0
fi

cp -a "$site" "$backup"
awk -v snippet="$snippet" '
  /^[[:space:]]*listen[[:space:]]+443[[:space:]]+ssl;/ { in_https=1 }
  in_https && !inserted && /^[[:space:]]*location[[:space:]]+\/[[:space:]]*\{/ {
    while ((getline line < snippet) > 0) print line
    close(snippet)
    inserted=1
  }
  { print }
  END { if (!inserted) exit 23 }
' "$site" > "$candidate"

install -m 644 "$candidate" "$site"
rm -f "$candidate"
if nginx -t; then
  systemctl reload nginx
  echo "Applied. Backup: $backup"
else
  cp -a "$backup" "$site"
  echo "Nginx validation failed; restored: $backup" >&2
  exit 1
fi
