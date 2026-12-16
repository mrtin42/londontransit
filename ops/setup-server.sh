#!/usr/bin/env bash
# One-time setup for a fresh Ubuntu 24.04 server. The first run is as root, from your Mac:
#   ssh root@<server> 'ADMIN_USER=<you> bash -s' < ops/setup-server.sh
# That creates <you> with sudo and your SSH key, then turns root login off. Later runs go through that user:
#   ssh <you>@<server> 'sudo bash -s' < ops/setup-server.sh
# Safe to run again: it skips anything already done.
set -euo pipefail
ADMIN_USER=${ADMIN_USER:-}

REPO=https://github.com/mrtin42/londontransit.git
HOME_DIR=/opt/londontransit
NODE_MAJOR=26

echo "==> Packages"
apt-get update -q
apt-get install -y -q git curl ca-certificates ufw

echo "==> Firewall: SSH in, nothing else (the bots only connect out)"
ufw allow OpenSSH >/dev/null
ufw --force enable >/dev/null

if [ -n "$ADMIN_USER" ]; then
  echo "==> Admin user $ADMIN_USER (sudo, same SSH key as root)"
  id "$ADMIN_USER" >/dev/null 2>&1 || useradd --create-home --shell /bin/bash --groups sudo "$ADMIN_USER"
  install -d -m 700 -o "$ADMIN_USER" -g "$ADMIN_USER" "/home/$ADMIN_USER/.ssh"
  [ -f "/home/$ADMIN_USER/.ssh/authorized_keys" ] || install -m 600 -o "$ADMIN_USER" -g "$ADMIN_USER" /root/.ssh/authorized_keys "/home/$ADMIN_USER/.ssh/authorized_keys"
  # no password to remember: logging in already needs your key
  echo "$ADMIN_USER ALL=(ALL) NOPASSWD:ALL" > "/etc/sudoers.d/90-$ADMIN_USER"
  chmod 440 "/etc/sudoers.d/90-$ADMIN_USER" && visudo -cqf "/etc/sudoers.d/90-$ADMIN_USER"
fi

echo "==> SSH: keys only, no passwords"
# root login goes off once there's an admin user to log in as, and stays off on later runs
root_login=prohibit-password
if [ -n "$ADMIN_USER" ] || grep -qs '^PermitRootLogin no' /etc/ssh/sshd_config.d/10-londontransit.conf; then
  root_login=no
fi
# 10- so it wins over the 50-cloud-init.conf that some images ship with (the first value sshd reads is the one it uses)
cat > /etc/ssh/sshd_config.d/10-londontransit.conf <<EOF
PasswordAuthentication no
KbdInteractiveAuthentication no
PermitRootLogin $root_login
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
Then: sudo systemctl start londontransit@staging
EOF
