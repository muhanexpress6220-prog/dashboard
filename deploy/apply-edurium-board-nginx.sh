#!/usr/bin/env bash
set -Eeuo pipefail

site=/etc/nginx/sites-available/younkyeong-nam
snippet=/home/ynam/edurium-dashboard/deploy/nginx-edurium-dashboard.conf
backup="${site}.before-edurium-board-$(date -u +%Y%m%dT%H%M%SZ)"
candidate=$(mktemp)

test -r "$site"
test -r "$snippet"
if grep -q 'location \^~ /dashboard/' "$site"; then
  echo 'Dashboard and board Nginx routes are already present; nothing changed.'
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
