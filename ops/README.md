# Running the bot on a server

One Ubuntu 24.04 server runs two copies of the bot, each restarted automatically by systemd after a crash or reboot:

| Bot | Branch | Folder | Service | Uptime check |
| --- | --- | --- | --- | --- |
| Test bot | `staging` | `/opt/londontransit/staging` | `londontransit@staging` | `localhost:1864` |
| Real bot | `master` | `/opt/londontransit/production` | `londontransit@production` | `localhost:1863` |

The bots only connect out (to Discord and TfL), so the firewall allows nothing in except SSH.

## First time
1. From your Mac: `ssh root@<server ip> 'bash -s' < ops/setup-server.sh`
2. Copy each bot's `.env` across (never commit them):
   `scp apps/bot/.env root@<server ip>:/opt/londontransit/staging/apps/bot/.env`
3. On the server: `chown londontransit: /opt/londontransit/*/apps/bot/.env && chmod 600 /opt/londontransit/*/apps/bot/.env`
4. `systemctl start londontransit@staging`

A bot without a `.env` doesn't start, so the real bot stays off until its `.env` is copied across.

## Everyday
| To... | Run on the server |
| --- | --- |
| Update a bot to the latest push on its branch | `londontransit-update staging` (or `production`) |
| Restart | `systemctl restart londontransit@staging` |
| Watch its log | `journalctl -u londontransit@staging -f` |
| See if it's up | `systemctl status londontransit@staging` or `curl localhost:1864` |
