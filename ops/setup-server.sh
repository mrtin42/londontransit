#!/usr/bin/env bash
# One-time setup for a fresh Ubuntu 24.04 server. Run as root, from your Mac:
#   ssh root@<server ip> 'bash -s' < ops/setup-server.sh
# Safe to run again: it skips anything already done.
set -euo pipefail

REPO=https://github.com/mrtin42/londontransit.git
HOME_DIR=/opt/londontransit
NODE_MAJOR=26

echo "==> Packages"
apt-get update -q
apt-get install -y -q git curl ca-certificates ufw

echo "==> Firewall: SSH in, nothing else (the bots only connect out)"
ufw allow OpenSSH >/dev/null
ufw --force enable >/dev/null

echo "==> SSH: keys only, no passwords"
# 10- so it wins over the 50-cloud-init.conf that some images ship with (the first value sshd reads is the one it uses)
cat > /etc/ssh/sshd_config.d/10-londontransit.conf <<'EOF'
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin prohibit-password
EOF
sshd -t && systemctl reload ssh

echo "==> Swap, so installing packages can't run out of memory on a small server"
if ! swapon --show | grep -q .; then
  fallocate -l 1G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

echo "==> Node.js $NODE_MAJOR"
if ! node -v 2>/dev/null | grep -q "^v$NODE_MAJOR\."; then
  curl -fsSL "https://deb.nodesource.com/setup_$NODE_MAJOR.x" | bash -
  apt-get install -y -q nodejs
fi

echo "==> User the bots run as"
id londontransit >/dev/null 2>&1 || useradd --system --create-home --home-dir "$HOME_DIR" --shell /usr/sbin/nologin londontransit

mkdir -p /etc/londontransit
cat > /etc/londontransit/staging.conf <<'EOF'
NODE_ENV=development
UPTIME_PORT=1864
EOF
cat > /etc/londontransit/production.conf <<'EOF'
NODE_ENV=production
UPTIME_PORT=1863
EOF

for name in staging production; do
  branch=$([ "$name" = production ] && echo master || echo staging)
  dir="$HOME_DIR/$name"
  echo "==> $name bot, from the $branch branch"
  if [ ! -d "$dir/.git" ]; then
    sudo -u londontransit git clone --quiet --branch "$branch" "$REPO" "$dir"
  fi
  (cd "$dir" && sudo -u londontransit npm "$( [ -f package-lock.json ] && echo ci || echo install )" --workspace @londontransit/bot --no-audit --no-fund --loglevel=error)
done

echo "==> Services"
install -m 644 "$HOME_DIR/staging/ops/londontransit@.service" /etc/systemd/system/londontransit@.service
install -m 755 "$HOME_DIR/staging/ops/update.sh" /usr/local/bin/londontransit-update
systemctl daemon-reload
systemctl enable londontransit@staging londontransit@production >/dev/null 2>&1

cat <<'EOF'

Done. Neither bot starts until it has a .env:
  /opt/londontransit/staging/apps/bot/.env      (test bot token)
  /opt/londontransit/production/apps/bot/.env   (real bot token, only once you're ready to roll out)
Then: systemctl start londontransit@staging
EOF
