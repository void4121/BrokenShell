---
title: Setting Up Wazuh as My Home Lab SIEM
date: 2026-12-24
published: false
pinned: false
tags:
  - projects
excerpt: >-
  I wanted to know what was happening on my own servers. Wazuh is free, runs in
  one VM and does way more than I expected.
---
I have a bunch of VMs doing a bunch of things. Game servers, Docker, a firewall. If one of them got popped, would I even know? Probably not. So I set up Wazuh.

#### What is it?

[Wazuh](https://wazuh.com/) is a free, open source SIEM and XDR. In normal words, you put a small agent on each machine, the agents send logs and system info back to one server, and you get one dashboard that tells you when something looks off.

It also checks what software you have installed against known vulnerabilities. I ran Nessus for that too, but the free version is limited and I ended up liking Wazuh's better.

#### The VM

I gave mine 4 CPUs, 8GB of RAM and 50GB of storage on Ubuntu Server. The CPU and RAM match what Wazuh recommends for up to 25 agents. The storage does not. They say 120GB if you want to keep 90 days of alerts, so go bigger than I did if you have the space.

Two more things before you start:

- Give it a static IP. Every agent needs to know where to find it.
- When the Ubuntu installer asks about storage, check that it's using the **whole** disk. Mine have a habit of only taking half.

#### Installing it

Heads up, my own notes are from version 4.8 and Wazuh is on 5.0 now. These are the steps from the current [quickstart](https://documentation.wazuh.com/current/quickstart.html), so check there for the newest version number before you copy this:

```bash
sudo apt update && sudo apt upgrade -y
curl -sO https://packages.wazuh.com/production/5.x/installation-assistant/wazuh-install-5.0.0.sh
sudo bash ./wazuh-install-5.0.0.sh -a -id
```

That puts everything on one VM. Go get a coffee.

When it's done it prints the admin password. **Save it in your password manager right then.** Go to `https://<your-wazuh-ip>`, log in as `admin`, and click past the certificate warning. It's self-signed, that's normal.

If you already run 4.x, don't run this on top of it. Look at their migration guide first.

#### Adding your first agent

A SIEM with no agents is just a very heavy web page. The easy way is to let the dashboard write the commands for you:

1. Go to **Agents management → Summary** and click **Deploy new agent**.
2. Pick the operating system and give it a name you'll recognize later. `game-server` is good, `ubuntu3` is not.
3. Run the commands it gives you on that machine.

Then start it:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now wazuh-agent
```

And check that it's talking to the server:

```bash
sudo grep ^status /var/ossec/var/run/wazuh-agentd.state
```

You want `status='connected'`. If it says pending, give it 30 seconds and try again.

The commands from the dashboard can have an enrollment token in them. Treat it like a password. Don't paste it in a screenshot, a forum post or, you know, a blog.

#### If the agent won't connect

Check these in order:

- **Can it reach the server?** With 5.0 the agents use TCP port 1517. If your VMs are on different VLANs like mine, your firewall needs a rule for it.
- **Did the server's IP change?** The agent is still knocking on the old door. This is why you want the static IP.
- **Is the clock right?** Bad time breaks certificates and makes your logs useless.

#### Now what?

Leave it alone for a day or two. You will get a lot of alerts, and most of them will be you. That's the point. You need to know what normal looks like before you can spot what isn't.

Then go break something on purpose. Type the wrong SSH password ten times and see what shows up. If nothing shows up, now you have something to fix.
