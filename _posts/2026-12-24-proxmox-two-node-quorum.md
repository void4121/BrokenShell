---
title: I Locked Myself Out of My Own Proxmox Cluster
date: 2026-12-24
published: true
pinned: false
tags:
  - projects
excerpt: >-
  Two nodes, one bad hosts file and no web GUI. How I got my Proxmox cluster
  talking again, and the fix I still haven't done.
---
I have two Proxmox servers, so of course I put them in a cluster. One screen to manage everything, looks cool, what could go wrong?

Then one day the web GUI wouldn't load. The nodes could ping each other just fine, but the cluster was dead.

#### What is quorum?

Every node in a cluster gets a vote. To make changes, the cluster needs **more than half** of the votes. That's quorum, and it stops two halves of a broken cluster from both thinking they're in charge.

With 3 nodes you can lose one and still have 2 out of 3. With 2 nodes, losing one leaves you with 1 out of 2. That's half, not more than half. So if either node drops, the other one loses quorum too.

When that happens Proxmox makes `/etc/pve` read only. That's where the cluster and VM configs live, so you can't really change anything.

#### What broke mine

`/etc/hosts`. That's it. The nodes had the wrong entries for each other, so Corosync (the part that keeps the cluster in sync) couldn't connect them. Ping by IP worked, which is why it looked fine.

Both nodes need the right entries for both nodes. The IPs in this post are examples, use your own:

```
127.0.0.1       localhost.localdomain localhost
192.168.50.11   pve.lab.local pve
192.168.50.12   pve2.lab.local pve2
```

Check it from each side:

```bash
getent hosts pve2   # run on pve
getent hosts pve    # run on pve2
```

Then restart Corosync on both nodes, starting with the one that's in better shape:

```bash
systemctl restart corosync
```

And see how it's doing:

```bash
pvecm status
```

You want to see `Quorate: Yes` and both nodes in the list.

#### If only one node is up

You can tell the node you have left to expect just one vote:

```bash
pvecm expected 1
```

That makes `/etc/pve` writable again so you can fix things. It's temporary.

**Be careful with this one.** Only do it if you're sure the other node is really off. If both are running and just can't see each other, you can end up with two nodes making different changes, or the same VM running twice on shared storage. That's a much worse day than the one you're having.

#### The real fix (that I haven't done)

Two nodes is always going to be fragile. The answer is a third vote, and it doesn't have to be a third server. Proxmox supports something called a QDevice, which is a small machine that only votes. It doesn't run any VMs. A Raspberry Pi can do it.

I have a Raspberry Pi. Did I set it up? No lol. It's still on the list, so I haven't tested these steps myself. This is what the [Proxmox docs](https://pve.proxmox.com/wiki/Cluster_Manager#_corosync_external_vote_support) say to do:

```bash
# on the Pi
sudo apt update
sudo apt install corosync-qnetd

# on BOTH Proxmox nodes
apt install corosync-qdevice

# on ONE Proxmox node, while everything is online
pvecm qdevice setup <IP-of-the-Pi>
```

The setup needs to log in to the Pi as root over SSH, so read that part of the docs first. After that `pvecm status` should show 3 expected votes, and you can lose one without the whole thing locking up.

#### What I learned

- Ping working doesn't mean name resolution is working. Check both.
- `pvecm status` is the first thing to run, not the last.
- Two nodes is not high availability. It's two ways to break one cluster.

I'll do a follow up when the Pi is finally set up. No promises on dates!
