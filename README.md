# OgigeConnect — Ahia Nsukka

An installable, offline-first web app (PWA) for shoppers around the relocated **Ogige Market**, Nsukka and the **UNN** campus.

> **MVP prototype:** trader profiles, stall numbers, phone numbers and prices are illustrative demo data. Escrow, runners and payments are simulated, and everything is stored locally in the browser.

## Features

| Section | What it does |
| --- | --- |
| **Find My Trader** | Directory mapping each trader's former Ogige stall (WAS) to their relocated shop (NOW). Multi-word ranked search, category filters, sort by rating/name, saved favourites, tap-to-call, copy number, pre-filled WhatsApp inquiry, community "Register Relocated Shop" with phone validation and duplicate checks. |
| **Market Runner** | Build a market list (with fair-price hints from the price index), editable item prices, bargaining notes, a **real voice note recorder** (falls back to a simulated clip if the mic is unavailable), runner choice, delivery zone, automatic budget cap (+10% buffer) and an escrow checkout with a 4-digit release PIN. The draft survives reloads. |
| **UNN Share-Bag** | Hostel/lodge group-buys of wholesale bags. Live countdowns, savings per student, slot progress, join/leave with full refund before the pool fills, start-a-pool with wholesaler and closing time, and invite via the share sheet or WhatsApp. When the last slot fills, every slot holder's order moves to bargaining. |
| **Nsukka Basket** | Crowdsourced price tracker. The fair range is the interquartile range of recent reports (one wild quote can't skew it), trends compare recent vs previous medians, sparklines show history, typo/outlier reports need confirmation, and any staple can be added to the runner list at its typical price. |
| **Escrow drawer** | Active/history views, step timeline with timestamps, hidden-by-default PIN, simulated runner progress, receipt step with actual spend and **automatic refund of the unspent budget**, PIN release, and cancellation while allowed. |

Also: installable PWA with offline caching, install prompt, offline banner, URL hash per section (back button and shareable links work), cross-tab sync, accessible dialogs (Esc, focus trap, focus restore), and a reset-demo button with undo. Data saved by the original single-file prototype (`ogige_*_v1` keys) is migrated automatically.

## Getting started

```bash
npm install
```

```bash
npm run dev
```

Other scripts:

```bash
npm test          # unit tests (Vitest)
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build locally
```

To serve from a sub-path (e.g. GitHub Pages at `/OgigeConnect/`), build with `BASE_PATH=/OgigeConnect/ npm run build`.

## Project structure

```
src/
  App.tsx                 app shell: header, tabs, banners, install prompt
  types.ts                domain types
  data/seed.ts            illustrative demo data
  state/                  reducer, persistence + v1 migration, store & toast contexts
  lib/                    pure logic: pricing stats, pool math, search, phone, formatting
  hooks/                  voice recorder, install prompt, online status, hash routing, clock
  components/             Modal, OrdersDrawer, Toasts, Sparkline, form fields
  features/               directory, runner, sharebag, prices
```

## Tech

React 19, TypeScript, Vite, Tailwind CSS v4, vite-plugin-pwa (Workbox), lucide-react icons, Vitest.
