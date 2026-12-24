---
title: Getting Rid of the TrueNAS Certificate Warning
date: 2026-12-24
published: true
pinned: false
tags:
  - projects
excerpt: >-
  TrueNAS 25.10 took out its built-in certificate authority. Here's how I made
  my own with OpenSSL so the browser stops yelling at me.
---
You know the page. "Your connection is not private." You click Advanced, you click Continue, you do it again tomorrow. I got tired of it.

TrueNAS used to let you make your own certificate authority in the web UI. Version 25.10 (Goldeye) removed that, so now you make the certificate somewhere else and import it. It's not as bad as it sounds.

#### What we're making

- **A certificate authority (CA).** This is the thing your devices will trust.
- **A certificate for TrueNAS**, signed by that CA.

Trust the CA once on each device, and anything it signs is trusted too. I did this on my Linux PC, not on the NAS. The IP here is an example, swap in yours.

#### 1. Make the CA

```bash
openssl genrsa -aes256 -out myCA.key 4096
openssl req -x509 -new -key myCA.key -sha256 -days 3650 -out myCA.crt \
  -subj "/CN=My Home Lab CA" -addext "keyUsage=critical,keyCertSign,cRLSign"
```

It will ask you for a password. Use a good one and save it in your password manager.

#### 2. Make the TrueNAS certificate

Browsers want the address in a field called the Subject Alternative Name. Leave it out and you get the warning anyway. Make a file called `truenas.ext`:

```
basicConstraints = CA:FALSE
keyUsage = digitalSignature, keyEncipherment
extendedKeyUsage = serverAuth
subjectAltName = IP:192.168.50.20
```

If you use a hostname, add it: `subjectAltName = IP:192.168.50.20, DNS:truenas.lab.local`

Then make the key and sign the certificate:

```bash
openssl genrsa -out truenas.key 2048
openssl req -new -key truenas.key -out truenas.csr -subj "/CN=truenas"
openssl x509 -req -in truenas.csr -CA myCA.crt -CAkey myCA.key -CAcreateserial \
  -out truenas.crt -days 820 -sha256 -extfile truenas.ext
```

Why 820 days and not 10 years? [Apple devices](https://support.apple.com/103769) reject server certificates that last longer than 825 days, even from your own CA. Put a reminder on your calendar.

Check your work:

```bash
openssl verify -CAfile myCA.crt truenas.crt
```

You want to see `truenas.crt: OK`.

#### 3. Import it into TrueNAS

1. Go to **Credentials → Certificates** and import a certificate.
2. Paste in `truenas.crt` as the certificate and `truenas.key` as the private key.
3. Go to **System → General Settings → GUI** and pick it as the HTTPS certificate.
4. Save. The page reloads with the new one.

You'll still get the warning at this point. Your PC doesn't know your CA yet.

#### 4. Trust the CA on your devices

Only `myCA.crt` goes on your devices. **Never** the `.key` file.

**Linux (Debian/Ubuntu):**

```bash
sudo cp myCA.crt /usr/local/share/ca-certificates/myCA.crt
sudo update-ca-certificates
```

**Firefox:** it can keep its own list. Settings → Privacy & Security → Certificates → View Certificates → Authorities → Import, then tick the box to trust it for websites.

**Windows:** double click `myCA.crt` → Install Certificate → put it in Trusted Root Certification Authorities.

**Mac:** import it in Keychain Access and set it to Always Trust.

Restart the browser and enjoy your boring little padlock.

#### Protect the CA key

Anyone who gets `myCA.key` and its password can make a certificate for *any* website and your devices will believe it. Your bank, your email, anything. Don't leave it on the NAS, don't put it in a GitHub repo, and don't paste it into your notes.

#### The other way

If you own a domain, you can get a real Let's Encrypt certificate using a DNS challenge. You don't have to open TrueNAS to the internet, and you don't have to install anything on your devices. If you have a lot of devices, or family who won't let you touch their phone, do that instead.
