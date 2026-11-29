# TV Motherboard Compatibility & Safe-Order Prototype — Design Specification

**Date:** 2026-11-28  
**Context:** Mendora Internship Assignment — Mobile-first, zero-backend clickable prototype demonstrating how a TV repair technician and parts suppliers resolve motherboard compatibility before spending a customer's money.

---

## 1. Goals & Constraints

- **No conventional e-commerce:** No SKU search bars, product grids, star-rating catalogues, or shopping carts.
- **No backend / no pipeline:** 100% client-side static React app (`localStorage`-persisted state with instant demo reset).
- **Mobile-first presentation:** `390×844` mobile app viewport framed cleanly on desktop (with edge-to-edge full height on actual phones).
- **Dual-persona 5-minute walkthrough:** Single phone frame with a persistent top role switcher (`Technician` ↔ `Supplier`) plus a lightweight walkthrough step strip (`1. Capture` → `2. Offers` → `3. Verify & Hold`) so a presenter can run one end-to-end repair job in five minutes.
- **Built for both low-app-comfort technicians and power users:** Guided photo + tap-to-circle + voice-first intake and plain-language trust checks by default, with progressive-disclosure **Pinout & Board Specs** drawers for experienced technicians.
- **Local repair shop flavor:** INR (`₹`) pricing, practical shop phrasing, WhatsApp-ready customer estimate summary.

---

## 2. Core Sample Repair Scenario

- **Shop / Technician:** Ramesh Electronics (`Ramesh`, Local TV Repair Shop)
- **Customer Job:** Samsung 43" 4K Smart TV — model `UA43TU8000KXXL`, LCD panel `CY-BT043HGPV1H`.
- **Fault:** TV fails to power on properly; red standby LED blinks twice. Main IC near HDMI-1 has visible burn damage.
- **Physical Evidence on Bench:**
  1. **TV Back & Panel Sticker Photo:** Clearly shows `UA43TU8000KXXL` and panel code `CY-BT043HGPV1H`.
  2. **Faulty Old Motherboard Photo:** Printed PCB silkscreen partially legible (`BN41-0275?`), while the white assembly/firmware sticker (`BN94-?????`) is heat-charred/unreadable.
  3. **Voice Note + Symptom Chips:** *"Red light blinking two times, IC near HDMI 1 burnt. Need exact board for 43-inch panel, 51-pin ribbon."*

### Two Competing Supplier Offers
1. **Lakshmi Spares (Low Price / High Risk):**
   - **Price & ETA:** `₹2,150` · Same-day local pickup/courier
   - **Attached Proof:** None (no board photo, no bench-test proof)
   - **Claim:** *"Same TU8000 series board available, pulled working, no returns on electronics."*
   - **Compatibility Signal:** Red/Amber risk warning — missing board photo, unverified donor panel size (could flip/solarize display), untested HDMI/eMMC.
2. **Metro TV Parts (Tested + Photo / 1 Unresolved Doubt Initially):**
   - **Price & ETA:** `₹2,950` · Delivery tomorrow 10 AM
   - **Attached Proof:** Clear motherboard photo + bench-tested badge (`Standby LED, 12V rail & HDMI 1-3 tested`).
   - **Initial Gap (Triggers Uncertainty Flow):** Quoted as `BN41-02756B / BN94-15759A`, **but donor TV panel size (`43"` vs `50"`) and LVDS Pin-1 orientation photo are initially unconfirmed**.
   - **Live Resolution:** Tech sends a 1-tap check request (*"Confirm 43" CY-BT043 donor panel & send LVDS + powered screen proof"*). Switching to **Supplier View** lets Metro TV Parts tap **"Confirm 43" Panel & Attach Boot Proof"**, flipping the status in **Tech View** from `1 Check Needed` to `Verified Fit`.

---

## 3. Information Architecture & Screen Flow

```text
Persistent Header Shell (Top of Mobile Frame)
├── Role Switcher: [ Technician ]  [ Supplier (2) ]
├── Walkthrough Strip: (1) Capture  (2) Offers  (3) Verify & Hold
└── [Reset Demo] icon button

TECHNICIAN VIEW
├── Screen T1: Repair Job Capture ("Explain What You Need")
│   ├── Step 1: TV & Panel Sticker (Tap to load/snap sticker photo -> shows extracted Model & Panel ID)
│   ├── Step 2: Old Motherboard Photo + Tap-to-Circle Marker (Tap board to highlight burnt code BN41-0275?)
│   ├── Step 3: Voice Note Recorder / Sample Playback + Transcript + 1-Tap Symptom Chips
│   ├── Progressive Disclosure: [+ Add Connector & Pinout Clues] (51-pin LVDS, 12-pin PSU, Single T-Con)
│   └── Primary CTA: "Send Board Request to Suppliers"
│
├── Screen T2: Supplier Offers ("Compare Before Spending Customer's Money")
│   ├── Collapsed Job Reference Header (Samsung UA43TU8000 · CY-BT043 · BN41-0275?)
│   ├── Offer Card A — Lakshmi Spares (₹2,150)
│   │   ├── Warning Banner: "High Risk — No Photo · Untested · Panel Unknown"
│   │   └── 1-Tap Action: "Ask for Board Photo & Test Proof" (sends check ping to Lakshmi Spares)
│   ├── Offer Card B — Metro TV Parts (₹2,950)
│   │   ├── Status Pill: "Photo + Bench Tested · 1 Check Needed" (turns green "Verified Fit" after check reply)
│   │   ├── Visual & Beyond-the-Photo Checklist Preview (3 checks)
│   │   └── Primary CTA: "Inspect Board & Verify Compatibility"
│   └── Live Status Banner when a verification check is awaiting supplier response
│
├── Screen T3: Board Inspector, Pinout Specs & Safe-Hold Decision
│   ├── Interactive Visual Board Compare:
│   │   ├── View toggle: [ Side-by-Side ] | [ Hotspot Zoom ]
│   │   └── 4 Clickable Inspection Hotspots on Old Board vs Supplier B Board:
│   │       1. Board Sticker & Rev (BN41-0275? vs BN41-02756B / BN94-15759A)
│   │       2. Screen Ribbon Slot (51-pin FI-RE51S LVDS, pin-1 orientation)
│   │       3. Power Plug (12-pin CNM803 harness)
│   │       4. Side I/O Ports (3x HDMI, Optical, RF Tuner, LAN spacing)
│   ├── "Beyond the Photo" 3 Plain Trust Checks:
│   │   ├── 1. Donor TV / Panel Firmware Match (Pending -> Confirmed 43" CY-BT043 after supplier reply)
│   │   ├── 2. Working Bench Test Proof (Standby + HDMI + Live lit screen photo)
│   │   └── 3. Fit & Return Protection (48-hr plug & boot guarantee)
│   ├── Progressive Disclosure Accordion: "Pinout & Board Specs (For Technicians)"
│   │   ├── PCB vs Assembly BOM/FW code (`BN41-02756B` vs `BN94-15759A`)
│   │   ├── Panel Interface (`51-pin FI-RE51S · 12V Vcc-Panel · JEIDA mapping`)
│   │   ├── PSU Harness `CNM803` (`12-pin: A5V / 13V / PS-ON / BL-ON`)
│   │   └── Bench Rails (`1.1V Core / 1.8V eMMC / 3.3V Stby · HDMI 1-3 EDID OK`)
│   ├── Uncertainty Resolution & Safe-Order Actions:
│   │   ├── If check still open: "Ask 1 Check Before Paying" (1-tap preset questions — no typing needed)
│   │   ├── Safe Order Option 1: "Lock Fit-Check Hold (Pay After 48h Boot Check)"
│   │   └── Safe Order Option 2: "Share Safe Quote with Customer" (WhatsApp-ready breakdown explaining ₹2,950 tested vs ₹2,150 risky)
│   └── Confirmation State (Hold Sheet): Hold/Order confirmed with tracking status & printable bench check ticket.

SUPPLIER VIEW
├── Supplier Switcher Tabs: [ Metro TV Parts ] | [ Lakshmi Spares ]
├── Structured "Board Identification Card" (What Supplier Receives):
│   ├── TV Model (`UA43TU8000KXXL`) + Panel Code (`CY-BT043HGPV1H`) badge
│   ├── Zoomable Tech Board Photo with red circle highlight on `BN41-0275?`
│   ├── Voice Note Playback + Transcript + Symptom Chips (`No Display`, `Burnt IC`, `51-pin LVDS`)
│   └── Connector Clues (`51-pin LVDS`, `12-pin PSU`)
├── Incoming Verification Requests Banner (highlights any 1-tap question sent by Tech)
│   ├── For Metro TV Parts: 1-tap button **"Confirm 43\" Panel & Attach Live Screen Proof"**
│   └── For Lakshmi Spares: 1-tap button **"Upload Board Photo & Update Quote"**
└── Live Quote Form / Status Card:
    ├── Price (`₹`), Delivery ETA
    ├── Toggles: [ Attach Board Photo ] [ Bench Tested Proof ] [ 48-hr Fit Return ]
    ├── Assembly / Donor Panel fields (`BN94-15759A`, `43" CY-BT043`)
    └── CTA: "Send / Update Offer to Technician" -> immediately updates Technician View and offers quick button "Switch to Tech View".
```

---

## 4. Technical Architecture & File Structure

- **Framework:** React 19 + TypeScript + Vite + Tailwind CSS + `lucide-react` icons.
- **State Management:** Single React Context (`src/context/RepairJobContext.tsx`) backed by `localStorage` (`mendora_tv_repair_demo_v1`) with typed actions:
  - `updateCapture(...)` — updates photo selections, circle marker coordinates, voice playback state, symptom chips, optional pinout clues.
  - `submitRequestToSuppliers()` — transitions capture into active matching state.
  - `askSupplierCheck(supplierId, checkType)` — dispatches a 1-tap visual/firmware check ping to a supplier.
  - `submitSupplierResponse(supplierId, responsePatch)` — lets Supplier View attach board photo, bench-test proof, donor panel confirmation, or update price/return policy.
  - `placeFitHold(supplierId)` / `resetDemo()` — locks safe hold or resets entire scenario cleanly for repeat walkthroughs.
- **Visual Assets (`public/assets/`):** Custom-generated high-resolution realistic hardware photography/illustrations so every photo in the prototype looks authentic:
  - `tv-sticker.png` — Samsung `UA43TU8000KXXL` rear label + `CY-BT043HGPV1H` panel sticker
  - `old-board-burnt.png` — TV mainboard showing burnt HDMI IC area and charred `BN94` paper sticker beside partly readable `BN41-0275?`
  - `supplier-b-board.png` — Clean matching replacement `BN41-02756B` motherboard with intact `BN94-15759A` sticker and clear 51-pin LVDS / 12-pin PSU sockets
  - `boot-test-proof.png` — Bench-tested board wired to a lit 43" test screen showing HDMI input working cleanly
  - `lvds-closeup.png` — Macro close-up of the 51-pin LVDS ribbon connector & Pin-1 arrow

### Planned Directory Layout
```text
src/
├── App.tsx
├── main.tsx
├── index.css
├── types/
│   └── repair.ts                 # Strictly typed job, supplier quote, hotspot, pinout & check models
├── data/
│   └── sampleJob.ts              # Realistic Samsung UA43TU8000 scenario, hotspots, pinout specs, initial quotes
├── context/
│   └── RepairJobContext.tsx      # Zero-backend shared state + localStorage persistence + reset
└── components/
    ├── MobileShell.tsx           # 390x844 phone frame on desktop, full-bleed on mobile, top Role Switcher & Step Strip
    ├── technician/
    │   ├── CaptureScreen.tsx     # 3-tap voice + photo + tap-to-circle intake + optional pinout clues
    │   ├── OffersScreen.tsx      # Two structured verification cards (no cart/catalog)
    │   ├── InspectorScreen.tsx   # Visual board compare (4 hotspots), Beyond-the-Photo checks, Pinout drawer & Safe-Hold
    │   └── CustomerQuoteModal.tsx# WhatsApp-friendly customer approval breakdown
    └── supplier/
        └── SupplierScreen.tsx    # Structured Board ID Card + incoming check pings + 2-tap supplier reply controls
```

---

## 5. Verification Plan

1. **TypeScript & Production Build:** `npm run build` (`tsc && vite build`) passes with zero errors or suppressions.
2. **Automated Browser E2E Walkthrough:**
   - Launch dev server and test live in Chrome:
     - Walk through `Capture` → `Send Request` → `Offers` → `Inspect Metro TV Parts` → `Ask 1 Check (Donor Panel & LVDS)` → flip to `Supplier View (Metro TV Parts)` → `Confirm 43" Panel & Attach Live Screen Proof` → flip back to `Tech View` → verify `Verified Fit` → click `Lock Fit-Check Hold` → verify `Reset Demo` restores initial state cleanly.
   - Verify mobile viewport (`390×844`) has zero horizontal overflow, clean contrast, clickable hotspots, and working accordion/modal states.
