---
title: One Lab Network Across Two Proxmox Servers (No Fancy Switch)
date: 2026-12-24
published: true
pinned: false
tags:
  - projects
excerpt: >-
  My OPNsense firewall lives on one server and I wanted the VMs on the other one
  behind it too. VXLAN did it without buying a new switch.
---
In my [home lab post](/home-labbing/) I showed the network topology but never really explained how the two servers connect. This is that part.

#### The problem

OPNsense is my firewall, and it's a VM on server 1. All my lab VMs on that server sit behind it on their own network. Then I built server 2, and its VMs had no way to get behind that same firewall.

The normal answer is VLANs, but you need a switch that supports them. I didn't have one, and I've made enough poor financial decisions already.

#### VXLAN

VXLAN takes your lab traffic, wraps it inside normal network packets and sends it to the other server, which unwraps it. To the VMs it looks like they're all plugged into the same switch. My home router has no idea any of this is happening.

Here's the layout. These IPs are examples, not my real ones:

| | Server 1 | Server 2 |
| --- | --- | --- |
| Home network (`vmbr0`) | 192.168.50.11 | 192.168.50.12 |
| Lab network (`vmbr1`) | OPNsense LAN, 10.20.30.1 | VMs only |

#### The config

Back up the file first. If you break networking on a server with no monitor plugged in, you're going for a walk.

```bash
cp /etc/network/interfaces /root/interfaces.bak
```

**Server 1**, in `/etc/network/interfaces`:

```
auto vxlan10
iface vxlan10 inet manual
    vxlan-id 10
    vxlan-local-tunnelip 192.168.50.11
    vxlan-remoteip 192.168.50.12
    vxlan-port 4789
    mtu 1450

auto vmbr1
iface vmbr1 inet manual
    bridge-ports vxlan10
    bridge-stp off
    bridge-fd 0
    mtu 1450
```

**Server 2** is the same thing with the two IPs swapped:

```
auto vxlan10
iface vxlan10 inet manual
    vxlan-id 10
    vxlan-local-tunnelip 192.168.50.12
    vxlan-remoteip 192.168.50.11
    vxlan-port 4789
    mtu 1450

auto vmbr1
iface vmbr1 inet manual
    bridge-ports vxlan10
    bridge-stp off
    bridge-fd 0
    mtu 1450
```

Then apply it on both:

```bash
ifreload -a
```

Notice `vmbr1` has no IP address. It doesn't need one. OPNsense is the gateway for the lab, the bridge is just the switch.

#### The 1450 thing

VXLAN adds 50 bytes to every packet. A normal network allows 1500, so what's inside can only be 1450. If your VMs still think they have 1500, you get the most annoying kind of problem: ping works, DNS works, and then big downloads or some websites just hang.

So set the MTU to 1450 inside the VMs too, and on the OPNsense LAN interface. In Proxmox you can set it on the VM's network card, under the advanced options.

#### Does it work?

Put a VM on server 2 on `vmbr1`, set it to DHCP and boot it. It should get an address from OPNsense over on server 1. Then check that full size packets make it across:

```bash
ping 10.20.30.1
ping -M do -s 1422 10.20.30.1   # 1422 + 28 bytes of headers = 1450
```

If the first one works and the second one doesn't, it's the MTU.

#### Good to know

- **VXLAN isn't encrypted.** Fine between two servers in my room. Don't run it across a network you don't trust.
- **Server 1 is a single point of failure.** If it goes down, so does OPNsense, and the lab VMs on server 2 lose their way out.
- **Proxmox can do this in the GUI now.** Look for SDN under Datacenter. I did it by hand, but if I was starting over I'd look there first.

No new hardware, and every lab VM is behind the same firewall no matter which server it's on. My wallet says thank you.
