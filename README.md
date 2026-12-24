<div align="center">

# 🚨 LOOTY BAY OPS
### The Ultimate Desktop Overlay, Live Tracker & Syndicate Companion for **ROB RUN**

[![ROB RUN on Steam](https://img.shields.io/badge/Steam-ROB%20RUN%20(App%204262460)-1b2838?style=for-the-badge&logo=steam&logoColor=white)](https://store.steampowered.com/app/4262460/ROB_RUN/)
[![Electron](https://img.shields.io/badge/Electron-35.x-47848F?style=for-the-badge&logo=electron&logoColor=white)](https://www.electronjs.org/)
[![Platform](https://img.shields.io/badge/Platform-Windows%20Overlay-ff3b5c?style=for-the-badge&logo=windows&logoColor=white)](#quick-start)
[![Live Steam Telemetry](https://img.shields.io/badge/Steam%20API-Live%20Players%20%26%20Patch%20Notes-2ee68a?style=for-the-badge)](#live-tracking--telemetry)
[![Development Started](https://img.shields.io/badge/Development%20Started-December%2020%2C%202026-f5c542?style=for-the-badge)](#-in-development--roadmap)
[![Auto-Sort](https://img.shields.io/badge/Auto--Sort%20Feature-In%20Development-b47cff?style=for-the-badge)](#-in-development--roadmap)

*Built for the brutal streets of **Looty Bay** — where every cop and every criminal is a real player, every heist is a race to the exit, and the Federal Raid wipes everything every 7 days.*

> 📅 **Project Timeline:** Development started on **December 20, 2026** and is actively maintained & expanding.

</div>

---

## 🎯 What Is Looty Bay Ops?

**Looty Bay Ops** is a native, translucent, always-on-top desktop overlay and full game companion designed specifically for **[ROB RUN](https://store.steampowered.com/app/4262460/ROB_RUN/)** (developed by Kefir).

Instead of alt-tabbing out of a firefight in Downtown or scrambling to calculate how many Decoders you need for a Highlands Villa, **Looty Bay Ops** floats cleanly over your game — with **Ghost Click-Through Mode**, a **Mini-HUD Bar**, **global in-game hotkeys**, **live Steam telemetry**, **heist timers**, **base defense calculators**, **loot & profit tracking**, and a **complete Looty Bay & State Map encyclopedia**.

---

## ✨ Complete Feature Breakdown

### 🖥️ True In-Game Overlay & Mini-HUD
- **Always-On-Top Translucent Window**: Adjust opacity on the fly (`30%–100%`) directly from the top bar.
- **Ghost Click-Through Mode (`Alt + C`)**: Lets mouse clicks pass straight through the overlay into ROB RUN while keeping your drill timers, profit, and run stopwatch visible.
- **Compact Mini-HUD Mode (`Alt + M`)**: Collapses the entire companion into a sleek floating bar showing:
  - Active Heist Run Stopwatch
  - Next Drill / Grow / Prison Timer
  - Live Session Net Profit (`$`)
  - 7-Day Federal Raid Wipe Countdown
- **System Tray & Global Hotkeys**: Control everything without leaving your game.

| Hotkey | Action |
| :--- | :--- |
| **`Alt + O`** | Show / Hide Overlay Window |
| **`Alt + M`** | Toggle Compact **Mini-HUD Bar** ↔ Full Overlay |
| **`Alt + C`** | Toggle **Ghost Click-Through Mode** |
| **`Alt + D`** | Instantly start a **60-Second Mini-Drill Timer** from in-game |
| **`Alt + R`** | Start / Check active **Looty Bay Heist Run** Stopwatch |

---

### 📡 Live Tracking & Telemetry
- **Live Steam Network Feed (`App ID: 4262460`)**: Pulls real-time **ROB RUN concurrent player counts** and official **Kefir patch notes / community announcements** directly from the Steam Web API.
- **Automatic Game Client Detection**: Detects when `ROB RUN` is running on Windows, displays a live status badge, tracks active **session playtime**, and scans your Steam installation & screenshots.
- **Live Heist Run & Extraction Tracker**:
  - Pick your active **Role** (`Masked Criminal`, `Unmasked Citizen`, `Police Shift`), **District** (`Downtown`, `Sunny Beach`, `Parkside`, `Loraine Hills`, `State Map`), and **Notoriety Level (`0–5`)**.
  - Log outcomes (`✅ Extracted`, `🚓 Surrendered`, `💀 Wasted`) to track your live **Extraction Success Rate %**, run durations, and haul history.
  - Tracks **Lifetime Jail Time Served** (persists across 7-day wipes for Veteran status).
- **Bank Vault Drill Prep Tracker (Lenny's Suspicious Door Barter)**:
  - Live progress counters for **Action Camera (`0/70 pts` at Notoriety 3+)**, **2× USB Hacking Tools (`0/12 pts`)**, and **`$50,000` cash**.
- **Built-in Local Squad / Event Webhook (`http://127.0.0.1:47399/event`)**:
  - POST JSON payloads from custom scripts or squad tools to push real-time `ALARM`, `RAID`, or `LOOT` alerts directly into the overlay with sound & Windows desktop notifications.

```bash
# Example: Trigger a live base raid alert inside the overlay
curl -X POST http://127.0.0.1:47399/event \
  -H "Content-Type: application/json" \
  -d '{"type":"ALARM","message":"Base Security Panel hack detected in Rivertown!"}'
```

---

### ⏱️ Heist Drills, Grow Rooms, Prison & 7-Day Wipe Timers
- **Heist & Action Timers**: Mini-Drill Safe Breach (`60s`), Bank Main Vault Drill (`3m`), Computer USB Hack (`45s`), City Alarm Heat Cooldown (`2m`), Fence Ambush Scout (`30s`).
- **Base & Production Timers**: Grow Room Harvest Cycle (`20m`), Chemical Lab (`30m`), Cargo Workbench Crack (`90s`), Base Raid-Block Lockout (`15m`), District Tax / Plot Rent Reminder (`12h`).
- **Law & Prison Timers**: Short / Medium / Heavy Prison Sentences + Police Shift timer (`30m`).
- **7-Day Federal Raid Wipe Countdown**: Schedule your server's exact wipe date/time (or click `+7 Days` on fresh wipe) to track remaining time before plots, bases, weapons, and banked cash reset.
- **Custom Timers** + **Synthesized Audio Chimes & Windows Notifications**.

---

### 💰 Loot, Cargo & Fence Profit Ledger
- Log stolen **Gold Bars, Cash Stacks, Gold Safes, Buletti Soltempra, Golden Egg Centerpieces, Grow Room Packages, Keycards, and Raided Base Safes**.
- **One-Click Heist Quick-Log**: Pick an operation (*Looty Bay Bank, Grand Hotel, Art Gallery, Stealth Street Loop, Rival Base Raid*) and click drops to log instantly.
- **Expense Tracking**: Deduct Decoders, Mini-Drills, Electronic Fuses, Weapons, and Armor to calculate real **Net Profit (`$`)**, **Live `$/hr`**, and profit breakdown by location.
- **One-Click CSV Export** for squad splits or wipe tracking.

---

### 💣 Base Defense, Decoder Raid & Grow Room Calculators
- **Exact Base Defense & Decoder Math**:
  - Select target building tier (**Trailer**, **Grow Room / Chem Lab**, **Small House**, **Large House**, **Highlands Luxury Villa**).
  - Enter installed **Electronic Fuses** (`Uncommon +1`, `Epic +3`, `Legendary +5`, `Red/Top +7`) with automatic panel slot validation.
  - Instantly computes **Total Defense Points** and exact **Decoders Required** (`ceil(TotalDefense / DecoderPower)`) + estimated raid cost across Tier I, II, and III Decoders.
- **Grow Room Passive Income Estimator**:
  - Calculates **per-harvest**, **hourly (`$/hr`)**, **daily**, and **6-day wipe** passive profit based on Grow Tables, cycle duration, and Fence package payout — with a one-click **Start Grow Harvest Timer** button.

---

### 🗺️ Complete Looty Bay Atlas, Heist Playbooks & Item Database
- **Items, Keys, Tools, Weapons & Vehicles Database**: Searchable & filterable reference covering `Gold Vault ID Card`, `Keycard #6`, `Police Armory ID`, `Deposit Box Keys`, `Bank Main Vault Drill`, `Jammer`, `Mini-Drill`, `USB Hacking Tool`, `Action Camera`, Electronic Fuses, Decoders, Cargo Workbench, Weapons (no-repair durability mechanics), and Vehicles (*Parking Terminal Rentals*, *Cargo Vans*, *Buletti Soltempra*).
- **Looty Bay & State Map Atlas**:
  - **Looty Bay Raid City**: *Downtown*, *Sunny Beach*, *Parkside*, *Loraine Hills*.
  - **Global / State Map**: *Lenny's Motel*, Tier 1 (*Dustbowl, Redstone, Fairfield, Rustvale*), Tier 2 (*Rivertown, Fallrock, El Peso*), Tier 3 (*Highlands*).
- **Step-by-Step Heist Playbooks**: Looty Bay Bank (Main & Gold Vault), Grand Hotel (*Buletti Soltempra*), Art Gallery (*Keycard #6*), Quiet Stealth Farming, and Rival Base Raids.
- **Cops, Surrender vs. Death & Wipe Rules Matrix**: Clear breakdown of Citizen vs. Criminal risk, why surrendering saves core equipped gear, Police Shifts, and what survives the 7-day Federal Raid wipe.
- **Lenny's Tree 7-Day Wipe Checklist & Auto-Saved Clan Notes**.

---

## 🚀 Quick Start

### Prerequisites
- **Windows 10 / 11 (64-bit)**
- **[Node.js](https://nodejs.org/) v18+**

### Installation & Launch
```powershell
# 1. Clone the repository
git clone https://github.com/IMI04x/looty-bay-ops-robrun.git
cd looty-bay-ops-robrun

# 2. Install Electron
npm install

# 3. Launch the Overlay (or double-click launch.bat)
npm start
```

> **Note for npm v11+ users:** If npm skips Electron's postinstall binary download, run `node node_modules/electron/install.js` once before `npm start`.

---

## 🏗️ Project Architecture

```text
robrun-companion/
├── main.js                  # Electron main process: transparent overlay, hotkeys, tray, Steam API, client detector & local webhook (:47399)
├── preload.js               # Secure contextBridge IPC layer exposing window.robrunApi
├── launch.bat               # One-click Windows launcher (starts overlay with no lingering console window)
├── package.json             # Project manifest & Electron runtime dependency
└── src/
    ├── index.html           # Full overlay shell + Compact Mini-HUD bar + 8 tactical feature tabs
    ├── styles.css           # Dark gunmetal, neon-crimson & cartel-gold translucent overlay theme
    ├── app.js               # Client state engine, live run stopwatch, timers, calculators, audio alerts & persistence
    └── data/
        └── robrun-data.js   # Complete ROB RUN encyclopedia (Looty Bay districts, heists, items, keys, fuses, decoders, Lenny's Tree)
```

---

## 🚧 In Development / Roadmap

*Development kicked off on **December 20, 2026** — here is what's currently being built next:*

- 🔄 **Auto-Sort Feature *(In Development)*:** Automatic smart sorting & categorization for loot hauls, keycards, base stash checklists, and item databases (sort by value, rarity, district, or cargo priority with one click).
- 🗺️ **Interactive Pinned Map Layer *(Planned)*:** Custom pin placement for rival base fuse counts, Fence ambush hotspots, and personal escape routes.

---

## 🔒 Fair Play & Safety
**Looty Bay Ops** is a **100% external companion overlay**. It does **not** inject into game memory, modify game files, automate gameplay inputs, or interfere with ROB RUN's anti-cheat in any way. It simply renders an always-on-top desktop companion window alongside public Steam Web API endpoints and local user-triggered tools.

---

<div align="center">
  <sub>Built for the survivors, hustlers, and syndicates of <strong>Looty Bay</strong>. Good luck before the next Federal Raid wipe. 🚨</sub>
</div>
