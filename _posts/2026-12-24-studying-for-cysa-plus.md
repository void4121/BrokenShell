---
title: I'm Studying for the CySA+ (CS0-004)
date: 2026-12-24
published: false
pinned: false
tags:
  - projects
excerpt: >-
  I'm just getting started on the new CySA+. Here's what's on it, how I'm
  studying, and the part I'm dreading.
---
I'm going for the CySA+. I'm writing this at the start on purpose, because "how I passed" posts are easy to find and "I'm on video 6 and already tired" posts are not.

#### What is it?

It's CompTIA's cert for security analysts. The job is watching a SIEM, looking into incidents, managing vulnerabilities, and explaining all of it to people who didn't ask for the details.

I'm studying for the new version, **CS0-004**, which came out in June 2026. If you're starting now, check the code on whatever you buy. There is a lot of CS0-003 stuff still floating around.

#### The exam

- Up to 85 questions
- 165 minutes
- 750 to pass, on a scale of 100 to 900
- Multiple choice, plus performance based questions (PBQs)

The PBQs drop you into a fake environment and tell you to do the work. You can't really memorize your way out of those.

| Domain | Weight |
| --- | --- |
| Security Operations | 34% |
| Vulnerability Management | 26% |
| Incident Response and Management | 24% |
| Reporting and Communication | 16% |

CompTIA has the full list of objectives as a free PDF on their site. Get it first.

#### How I'm studying

I'm going through Jason Dion's video course and keeping my notes in Notion. Every video gets its own page in a table with the exam objective, a quiz score and a "Reviewed" checkbox.

How many are checked? We don't talk about that.

My one rule is to not just write down definitions. If I can't explain when I would actually use something, I don't know it yet.

#### What I'm looking forward to

Detection and analysis. That's the fun part for me, and it's the biggest chunk of the exam. I also have a home lab with Wazuh running in it, so when a video talks about SIEM alerts I can go look at real ones. Most of them are caused by me.

One thing that has already stuck: you have to know what normal looks like before you can spot what isn't. Sounds obvious. Then you open your own logs and realize you have no idea what half of it is.

#### What I'm dreading

Reporting and communication. It's the domain that feels the least familiar to me.

Which is funny, because I built [LogLens](/loglens/) partly so I'd never have to write an incident report from scratch again. Turns out you still have to know what a good one looks like. Go figure.

It's only 16% and it would be easy to skip. But finding the bad thing doesn't help much if nobody understands what you found.

#### What's next

Keep going through the course, do the hands on stuff in my lab, and fix that Reviewed column. I'll post an update when I have something worth sharing, pass or fail.

If you've taken CS0-004 already, let me know how it went. No exam questions please, I'd like to keep the cert once I get it.
