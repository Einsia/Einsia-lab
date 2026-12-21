---
draft: false
title: "InsightFDE"
snippet: "Turning private hospital data into public neuro-oncology benchmarks: only case-free insight cards and aggregate scores leave the hospital. Training on the 208 public questions of TNT-Bench raises the round-level score of Qwen3.8-27B on the private probe questions from 24.8% to 46.7%."
url: "/insightfde/"
publishDate: "2026-11-29"
author: "Navers Lab · Einsia.AI"
category: "Benchmarks"
tags: [benchmark, medical, neuro-oncology, privacy, fde]
banner:
  src: "/insightfde/overview.png"
  alt: "InsightFDE overview: failures found on private probe questions become case-free insight cards, from which the 208 public five-round consultation questions of TNT-Bench are rebuilt; closed-loop checks test fidelity and training"
links:
  - label: "Paper"
    pending: true
    style: "outline"
  - label: "Leaderboard"
    href: "/insightfde/#leaderboard"
    style: "outline"
  - label: "GitHub"
    pending: true
    style: "outline"
---

InsightFDE turns model failures found on private hospital cases into case-free insight cards and rebuilds them as TNT-Bench, 208 public five-round consultation questions over 50 brain tumor types.
