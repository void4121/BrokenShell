---
title: "Palworld on TrueNAS: Stuck on \"Waiting for user info\""
date: 2026-12-24
published: true
pinned: false
tags:
  - projects
excerpt: >-
  I restarted my Palworld server to update it and it never came back up. Turns
  out Steam was fine and my volume mounts were not.
---
All I wanted to do was update my Palworld server. That's it. Instead it got stuck here:

```
Connecting anonymously to Steam Public...OK
Waiting for client config...OK
Waiting for user info...ERROR! (Timed out)
```

Every restart, same thing, for over an hour. If you're here because you googled that error, check your volume mounts first. That was my problem.

#### How updating works

I run Palworld as an app on TrueNAS with the `ich777/steamcmd:palworld` image. There is no update button for the game itself. Every time the container starts, it runs SteamCMD, which checks Steam for the newest server build and installs it.

So to update: stop the app, start the app. When it works, it's great.

#### What it wasn't

- **Networking.** A `wget` to `api.steampowered.com` from the TrueNAS shell worked right away.
- **Steam having a bad day.** It failed the same way on every single retry.

You can run the same check:

```bash
wget -O- https://api.steampowered.com/ISteamWebAPIUtil/GetServerInfo/v1/
```

If you get a `200 OK`, your server can reach Steam and you can stop blaming your firewall.

#### What it was

I had two different container paths pointing at the same folder on the host:

```yaml
# WRONG, both of these use the same host folder
volumes:
  - source: /mnt/tank/apps/palworld
    target: /serverdata/serverfiles
  - source: /mnt/tank/apps/palworld
    target: /serverdata/steamcmd
```

`serverfiles` is the game. `steamcmd` is where SteamCMD keeps its own files. With both dumped in one folder they were stepping on each other every time the container started, and the Steam login is where it fell over.

#### The fix

**1. Stop the app and back up your saves.** I have lost game servers before. Learn from me.

**2. Make two folders and copy the game data over.** Changing the mounts doesn't move your files. Skip this and the server boots into a brand new empty world, which is a fun way to have a heart attack.

```bash
sudo mkdir -p /mnt/tank/apps/palworld/serverfiles /mnt/tank/apps/palworld/steamcmd
sudo rsync -av /mnt/tank/apps/palworld/Pal/ /mnt/tank/apps/palworld/serverfiles/Pal/
```

Then check that the sizes match:

```bash
sudo du -sh /mnt/tank/apps/palworld/Pal/Saved/SaveGames/0
sudo du -sh /mnt/tank/apps/palworld/serverfiles/Pal/Saved/SaveGames/0
```

**3. Give each path its own folder.** In TrueNAS, edit the app's YAML:

```yaml
volumes:
  - type: bind
    source: /mnt/tank/apps/palworld/serverfiles
    target: /serverdata/serverfiles
  - type: bind
    source: /mnt/tank/apps/palworld/steamcmd
    target: /serverdata/steamcmd
```

My app also has an `init` service that mounts `serverfiles`. If yours does too, change it there as well.

**4. Turn on validation for one start.** Copying the whole `Pal` folder also copies the old game files, so the server can end up on an older version than your client. Set this in the environment section:

```yaml
environment:
  VALIDATE: 'true'
```

SteamCMD checks every game file against Steam and downloads anything that doesn't match. Your saves aren't part of that download. Once the log shows the current version you can set it back to `'false'`.

#### If your world looks gone

Don't panic yet. If the server started before you copied your data, it made a new empty world next to your real one. Look in here:

```
serverfiles/Pal/Saved/SaveGames/0/
```

The real one is bigger and has a bunch of backups in it. Stop the app and **move** the empty one somewhere else. Don't delete anything until you've logged in and seen your base.

#### What I learned

Never point two container paths at the same host folder when one is for the app and the other is for a tool's own files. The error said Steam, the problem was storage. I would have been staring at the firewall all night.
