#!/usr/bin/env bash
# Update a bot to the latest code on its branch and restart it. Run as root:
#   londontransit-update staging      (the staging branch)
#   londontransit-update production   (the master branch)
set -euo pipefail

name=${1:?say which bot: staging or production}
case "$name" in
  staging) branch=staging ;;
  production) branch=master ;;
  *) echo "unknown bot: $name (use staging or production)" >&2; exit 1 ;;
esac
dir=/opt/londontransit/$name

sudo -u londontransit git -C "$dir" fetch --quiet origin "$branch"
sudo -u londontransit git -C "$dir" reset --quiet --hard "origin/$branch" # .env is untracked, so it's kept
(cd "$dir" && sudo -u londontransit npm "$( [ -f package-lock.json ] && echo ci || echo install )" --workspace @londontransit/bot --no-audit --no-fund --loglevel=error)
install -m 755 "$dir/ops/update.sh" /usr/local/bin/londontransit-update 2>/dev/null || true
systemctl restart "londontransit@$name"

echo "$name is now on $(sudo -u londontransit git -C "$dir" log -1 --format='%h %s')"
sleep 15
systemctl --no-pager --lines=8 status "londontransit@$name" | tail -n 9
