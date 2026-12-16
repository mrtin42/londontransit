# Running the bot on a server

One Ubuntu 24.04 server runs two copies of the bot, each restarted automatically by systemd after a crash or reboot:

| Bot | Branch | Folder | Service | Uptime check |
| --- | --- | --- | --- | --- |
| Test bot | `staging` | `/opt/londontransit/staging` | `londontransit@staging` | `localhost:1864` |
| Real bot | `master` | `/opt/londontransit/production` | `londontransit@production` | `localhost:1863` |

The bots only connect out (to Discord and TfL), so the firewall allows nothing in except SSH.

The bots run as a `londontransit` user that can't log in. You log in as your own user and use `sudo`; root can't log in over SSH.

## First time
1. From your Mac: `ssh root@<server> 'ADMIN_USER=<you> bash -s' < ops/setup-server.sh`
   This creates `<you>` with sudo and the same SSH key, then turns root login off. From now on it's `ssh <you>@<server>`.
2. Copy each bot's `.env` across (never commit them):
   `scp apps/bot/.env <you>@<server>:/tmp/staging.env`
3. On the server: `sudo install -m 600 -o londontransit -g londontransit /tmp/staging.env /opt/londontransit/staging/apps/bot/.env && rm /tmp/staging.env`
4. `sudo systemctl start londontransit@staging`

To rerun the setup later: `ssh <you>@<server> 'sudo bash -s' < ops/setup-server.sh`

A bot without a `.env` doesn't start, so the real bot stays off until its `.env` is copied across.

## Everyday
Run these on the server, with `sudo` in front.

| To... | Run on the server |
| --- | --- |
| Update a bot to the latest push on its branch | `londontransit-update staging` (or `production`) |
| Restart | `systemctl restart londontransit@staging` |
| Watch its log | `journalctl -u londontransit@staging -f` |
| See if it's up | `systemctl status londontransit@staging` or `curl localhost:1864` |
