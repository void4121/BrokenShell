---
title: Kali Was Painfully Slow on Proxmox, So I Started Over
date: 2026-12-24
published: false
pinned: false
tags:
  - projects
excerpt: >-
  6 cores, 8GB of RAM and it still felt like a slideshow. The prebuilt Kali
  image and NoMachine fixed it.
---
A while back I wrote down [how I set up Kali on Proxmox](/kali-on-prox/). This is the follow up where I admit it ran like garbage.

The VM had 6 cores and 8GB of RAM, so it should have been fine. Opening a menu felt like sending a letter.

#### What was going on

I was looking at the desktop through the Proxmox console, and I had SPICE and a VirtIO GPU both set up on the same VM. Two displays fighting each other, no real graphics card behind either one.

I messed with the settings for a while and then gave up and did it differently. Two changes:

1. Use the **prebuilt** Kali image instead of installing it myself.
2. Use **NoMachine** for the desktop instead of the Proxmox console.

#### 1. Get the prebuilt image

Kali makes a ready to go image for QEMU, which is what Proxmox runs on. Go to [kali.org/get-kali](https://www.kali.org/get-kali/), choose the pre-built virtual machines and copy the link for the QEMU one. Then in the Proxmox shell:

```bash
cd /var/tmp
wget <the-link-you-copied>
apt install p7zip-full
7z x kali-linux-*-qemu-amd64.7z
```

Make sure you have the space. Mine was a 3.6GB download that unpacked to 15GB.

#### 2. Make an empty VM

In the Proxmox GUI, create a VM with these:

- OS: do not use any media
- Disks: delete the default one
- CPU: type `host`, and however many cores you can spare (I used 6)
- Memory: 8GB
- QEMU Guest Agent: on

Mine is VM 102. Swap in your own number below.

#### 3. Import the disk

```bash
qm importdisk 102 kali-linux-*-qemu-amd64.qcow2 local --format qcow2
```

`local` is the name of my storage. Note the `--format qcow2` part. I left it off the first time, Proxmox turned the disk into a raw file, and the VM wouldn't start because of an alignment error. I had to convert it back. If your storage is LVM or ZFS, leave that option off, because those only do raw.

Now attach it:

1. In the VM's **Hardware** tab, double click **Unused Disk 0** and click Add.
2. In **Options → Boot Order**, turn on that disk and move it to the top.

Start it up. The login is `kali` / `kali`, and yes, everybody knows that. Change it now:

```bash
passwd
```

#### 4. Guest agent and NoMachine

```bash
sudo apt update
sudo apt install -y qemu-guest-agent
```

Then download the Linux DEB from [nomachine.com](https://www.nomachine.com/) inside the VM and install it:

```bash
sudo dpkg -i nomachine_*_amd64.deb
```

It might complain that CUPS is missing. That's just printing, ignore it.

Install NoMachine on your own PC too, connect to the VM's IP on port 4000, and enjoy a desktop that moves when you move the mouse.

Once you **know** that works, you can turn the VM's display down in Proxmox, since you're not using that console anymore. Don't do it first, always keep a way back in.

#### Before you go scanning things

- Put Kali on your lab network if you have one, not the same network as everyone's phones.
- Only let your own PC reach port 4000. The firewall rules are in [the first post](/kali-on-prox/).
- Take a snapshot now, while it's clean. You will break it. That's what it's for.

#### What I learned

More CPU and RAM wasn't the answer. The VM was fine, the way I was looking at it was slow. Sometimes starting over takes less time than fixing it.
