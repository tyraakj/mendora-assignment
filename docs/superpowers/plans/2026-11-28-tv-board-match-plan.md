# TV Motherboard Compatibility & Safe-Order Prototype Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a zero-backend, mobile-first clickable prototype helping a TV repair technician explain a faulty motherboard without typing SKUs, compare competing supplier offers visually and technically, resolve compatibility uncertainty, and place a safe Fit-Check Hold while also demonstrating how suppliers receive and reply to the structured request.

**Architecture:** Client-side React 19 + TypeScript + Vite + Tailwind CSS SPA rendered inside a `390×844` mobile shell on desktop (full-bleed on phones). A single typed reducer + React Context persisted to `localStorage` (`mendora_tv_repair_demo_v1`) drives both the **Technician** and **Supplier** views in real time, backed by realistic hardware photography in `public/assets/`.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS (`@tailwindcss/vite`), `lucide-react`, Node 24 built-in test runner (`node --test`) for reducer logic verification.

## Global Constraints

- Zero backend, zero server APIs, zero conventional e-commerce catalogue/SKU search/shopping cart.
- Mobile-first `390×844` shell on desktop, responsive full-screen on mobile; zero horizontal overflow.
- Single phone frame with top Role Switcher (`Technician` ↔ `Supplier`) and walkthrough step strip (`1. Capture` → `2. Offers` → `3. Verify & Hold`) + `Reset Demo`.
- INR (`₹`) local repair shop pricing (`₹2,150` risky offer vs `₹2,950` tested-photo offer).
- Progressive disclosure: plain photo/voice/badges by default for low-app-comfort technicians, with an expandable **Pinout & Board Specs** drawer for power users.
- No `@ts-ignore`, `@ts-expect-error`, `any` casts, or weakened lint/TS config.

---

### Task 1: Project Scaffolding & Design Tokens

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `index.html`
- Create: `src/index.css`
- Create: `src/main.tsx`

**Interfaces:**
- Produces: runnable Vite dev/build pipeline (`npm run dev`, `npm run build`, `npx tsc --noEmit`) with Tailwind v4 utility classes and `Plus Jakarta Sans` + `JetBrains Mono` typography tokens.

- [ ] **Step 1: Write `package.json`, `tsconfig.json`, and `vite.config.ts`**

`package.json`:
```json
{
  "name": "mendora-tv-board-match",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "node --test src/context/repairReducer.test.ts"
  },
  "dependencies": {
    "lucide-react": "^0.511.0",
    "react": "^19.1.0",
    "react-dom": "^19.1.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.1.4",
    "@types/react": "^19.1.2",
    "@types/react-dom": "^19.1.2",
    "@vitejs/plugin-react": "^4.4.1",
    "tailwindcss": "^4.1.4",
    "typescript": "~5.8.3",
    "vite": "^6.3.5"
  }
}
```

`tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
```

`vite.config.ts`:
```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

- [ ] **Step 2: Write `index.html`, `src/index.css`, and minimal `src/main.tsx`**

`index.html`:
```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
    <title>BoardCheck — TV Motherboard Match & Safe Hold</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
      rel="stylesheet"
    />
  </head>
  <body class="bg-slate-950 text-slate-900 antialiased selection:bg-amber-200 selection:text-slate-900">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

`src/index.css`:
```css
@import "tailwindcss";

@theme {
  --font-sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, monospace;
}

@layer base {
  body {
    font-family: var(--font-sans);
  }
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
```

- [ ] **Step 3: Install dependencies and verify baseline Vite build**

Run: `npm install` (outside sandbox if network required) followed by `npx tsc --noEmit` in sandbox.
Expected: Packages install cleanly and TypeScript compiles with 0 errors.

---

### Task 2: Domain Types, Sample Repair Job & Pure State Reducer (TDD)

**Files:**
- Create: `src/types/repair.ts`
- Create: `src/data/sampleJob.ts`
- Create: `src/context/repairReducer.ts`
- Create: `src/context/RepairJobContext.tsx`
- Test: `src/context/repairReducer.test.ts`

**Interfaces:**
- Produces:
  - `RoleMode = 'technician' | 'supplier'`
  - `TechScreen = 'capture' | 'offers' | 'inspector'`
  - `SupplierId = 'metro' | 'lakshmi'`
  - `CheckRequestType = 'panel_and_boot' | 'photo_and_test' | 'lvds_pinout'`
  - `RepairAppState`, `SupplierOffer`, `BoardHotspot`, `PinoutSpecItem`
  - `repairReducer(state: RepairAppState, action: RepairAction): RepairAppState`
  - `RepairJobProvider` and `useRepairJob()` hook

- [ ] **Step 1: Create `src/types/repair.ts` and `src/data/sampleJob.ts`**

`src/types/repair.ts`:
```ts
export type RoleMode = 'technician' | 'supplier';
export type TechScreen = 'capture' | 'offers' | 'inspector';
export type SupplierId = 'metro' | 'lakshmi';
export type CheckRequestType = 'panel_and_boot' | 'photo_and_test' | 'lvds_pinout';
export type TrustStatus = 'verified' | 'pending' | 'missing';

export interface CircleMarker {
  xPercent: number;
  yPercent: number;
  note: string;
}

export interface BoardHotspot {
  id: 'sticker' | 'lvds' | 'psu' | 'ports';
  label: string;
  shortLabel: string;
  oldBoardPos: { x: number; y: number };
  supplierBoardPos: { x: number; y: number };
  oldBoardDetail: string;
  supplierBoardDetail: string;
  matchStatus: 'match' | 'check' | 'resolved';
  resolvedDetail: string;
  techTip: string;
}

export interface PinoutSpecItem {
  id: string;
  label: string;
  oldValue: string;
  supplierValue: string;
  verifiedValue: string;
  requiresCheck?: boolean;
}

export interface CheckPing {
  id: string;
  type: CheckRequestType;
  label: string;
  sentAt: string;
  status: 'awaiting_supplier' | 'answered';
  supplierReplyNote?: string;
  attachedProofImage?: string;
}

export interface SupplierOffer {
  id: SupplierId;
  name: string;
  city: string;
  responseTime: string;
  priceInr: number;
  etaLabel: string;
  boardPcbCode: string;
  assemblyCode: string;
  donorPanelConfirmed: string | null;
  hasBoardPhoto: boolean;
  boardPhotoUrl: string | null;
  benchTested: boolean;
  benchTestDetails: string;
  bootProofPhotoUrl: string | null;
  lvdsCloseupUrl: string | null;
  fitReturnPolicy: string;
  hasFitGuarantee: boolean;
  supplierNote: string;
  checkPings: CheckPing[];
}

export interface TechCaptureData {
  tvBrandModel: string;
  panelCode: string;
  tvSizeInches: string;
  partialBoardCode: string;
  stickerCaptured: boolean;
  boardPhotoCaptured: boolean;
  circleMarker: CircleMarker;
  voiceNotePlayed: boolean;
  voiceRecordedCustom: boolean;
  voiceDurationSec: number;
  voiceTranscript: string;
  selectedSymptoms: string[];
  selectedConnectorClues: string[];
  showPinoutClues: boolean;
}

export interface HoldOrder {
  supplierId: SupplierId;
  supplierName: string;
  priceInr: number;
  mode: 'fit_hold' | 'direct_request';
  ticketCode: string;
  createdAt: string;
}

export interface RepairAppState {
  role: RoleMode;
  techScreen: TechScreen;
  activeSupplierTab: SupplierId;
  selectedOfferId: SupplierId;
  requestSubmitted: boolean;
  capture: TechCaptureData;
  offers: Record<SupplierId, SupplierOffer>;
  holdOrder: HoldOrder | null;
}
```

- [ ] **Step 2: Write the failing reducer tests in `src/context/repairReducer.test.ts`**

```ts
import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../data/sampleJob.ts';
import { repairReducer } from './repairReducer.ts';

test('submitting tech capture opens offers screen and marks requestSubmitted', () => {
  const initial = createInitialState();
  const next = repairReducer(initial, { type: 'SUBMIT_REQUEST' });
  assert.equal(next.requestSubmitted, true);
  assert.equal(next.techScreen, 'offers');
});

test('technician sending panel_and_boot check creates awaiting ping on metro', () => {
  const initial = repairReducer(createInitialState(), { type: 'SUBMIT_REQUEST' });
  const next = repairReducer(initial, {
    type: 'ASK_SUPPLIER_CHECK',
    supplierId: 'metro',
    checkType: 'panel_and_boot',
  });
  assert.equal(next.offers.metro.checkPings.length, 1);
  assert.equal(next.offers.metro.checkPings[0].status, 'awaiting_supplier');
});

test('supplier confirming panel and boot proof marks ping answered and sets donorPanelConfirmed', () => {
  let state = repairReducer(createInitialState(), { type: 'SUBMIT_REQUEST' });
  state = repairReducer(state, {
    type: 'ASK_SUPPLIER_CHECK',
    supplierId: 'metro',
    checkType: 'panel_and_boot',
  });
  state = repairReducer(state, {
    type: 'SUPPLIER_CONFIRM_PANEL_AND_BOOT',
    supplierId: 'metro',
  });
  assert.equal(state.offers.metro.donorPanelConfirmed, '43" CY-BT043HGPV1H');
  assert.equal(state.offers.metro.bootProofPhotoUrl, '/assets/boot-test-proof.png');
  assert.equal(state.offers.metro.checkPings[0].status, 'answered');
});

test('placing fit-check hold creates holdOrder ticket and reset restores initial state', () => {
  let state = repairReducer(createInitialState(), { type: 'SUBMIT_REQUEST' });
  state = repairReducer(state, {
    type: 'PLACE_FIT_HOLD',
    supplierId: 'metro',
    mode: 'fit_hold',
  });
  assert.equal(state.holdOrder?.supplierId, 'metro');
  assert.equal(state.holdOrder?.mode, 'fit_hold');
  const reset = repairReducer(state, { type: 'RESET_DEMO' });
  assert.equal(reset.holdOrder, null);
  assert.equal(reset.techScreen, 'capture');
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `node --test src/context/repairReducer.test.ts`
Expected: FAIL (`Cannot find module './repairReducer.ts'` or `'../data/sampleJob.ts'`).

- [ ] **Step 4: Implement `src/data/sampleJob.ts`, `src/context/repairReducer.ts`, and `src/context/RepairJobContext.tsx`**

Include complete typed data in `sampleJob.ts`:
- `SYMPTOM_OPTIONS`, `CONNECTOR_CLUE_OPTIONS`, `BOARD_HOTSPOTS`, `PINOUT_SPEC_ROWS`
- `createInitialState()` returning deep copy so `RESET_DEMO` never mutates frozen templates
- `repairReducer` handling all actions (`SET_ROLE`, `SET_TECH_SCREEN`, `SET_ACTIVE_SUPPLIER_TAB`, `OPEN_INSPECTOR`, `UPDATE_CAPTURE`, `TOGGLE_SYMPTOM`, `TOGGLE_CONNECTOR_CLUE`, `SUBMIT_REQUEST`, `ASK_SUPPLIER_CHECK`, `SUPPLIER_CONFIRM_PANEL_AND_BOOT`, `SUPPLIER_UPLOAD_LAKSHMI_PROOF`, `SUPPLIER_UPDATE_OFFER`, `PLACE_FIT_HOLD`, `RESET_DEMO`)

- [ ] **Step 5: Run tests to verify they pass**

Run: `node --test src/context/repairReducer.test.ts`
Expected: All 4 tests PASS.

---

### Task 3: Realistic TV Board & Sticker Assets (`public/assets/`)

**Files:**
- Create: `public/assets/tv-sticker.png`
- Create: `public/assets/old-board-burnt.png`
- Create: `public/assets/supplier-b-board.png`
- Create: `public/assets/boot-test-proof.png`
- Create: `public/assets/lvds-closeup.png`

**Interfaces:**
- Produces: 5 static image files under `public/assets/` loaded cleanly via `/assets/*.png` across Capture, Inspector, and Supplier views.

- [ ] **Step 1: Generate crisp top-down Samsung TV motherboard and sticker visuals using `image-generator`**
  - `public/assets/tv-sticker.png`: Rear Samsung TV model & panel rating sticker showing `UA43TU8000KXXL` and `CY-BT043HGPV1H`.
  - `public/assets/old-board-burnt.png`: Top-down photo of a green TV mainboard on a repair workbench mat with visible burn/soot near HDMI port and a charred paper sticker beside silkscreen `BN41-0275`.
  - `public/assets/supplier-b-board.png`: Top-down clean photo of matching green TV mainboard with crisp white sticker `BN94-15759A`, `BN41-02756B`, clear 51-pin ribbon connector on top edge, 12-pin white power socket on right, and 3 HDMI ports on bottom/left.
  - `public/assets/boot-test-proof.png`: TV repair test bench showing the motherboard wired to an open 43" LCD panel displaying a sharp HDMI test screen and color bars.
  - `public/assets/lvds-closeup.png`: Macro photo of a 51-pin LVDS FFC ribbon connector with `PIN 1` arrow marking and lock latch.

- [ ] **Step 2: Visually verify generated assets exist and load properly in `public/assets/`**

---

### Task 4: Mobile App Shell & Role/Walkthrough Navigation

**Files:**
- Create: `src/components/MobileShell.tsx`
- Modify: `src/App.tsx`
- Modify: `src/main.tsx`

**Interfaces:**
- Consumes: `useRepairJob()` from `src/context/RepairJobContext.tsx`
- Produces: Desktop `390×844` centered phone shell (full-bleed on `<640px` screens), persistent header with:
  - App identity (`BoardCheck`) + `Reset Demo` button
  - Role Switcher pill (`Technician` | `Supplier` with unread/pending ping badge when checks exist)
  - 3-step Walkthrough Strip in Technician mode (`1. Capture` → `2. Offers` → `3. Verify & Hold`)

- [ ] **Step 1: Build `src/components/MobileShell.tsx`, update `src/App.tsx` and `src/main.tsx`**
- [ ] **Step 2: Verify `npx tsc --noEmit` passes**

---

### Task 5: Technician Guided Capture Screen (`CaptureScreen.tsx`)

**Files:**
- Create: `src/components/technician/CaptureScreen.tsx`

**Interfaces:**
- Consumes: `useRepairJob()` (`state.capture`, `dispatch`)
- Produces: Guided 3-step no-SKU intake screen:
  1. **TV & Panel Sticker** card with sample photo preview and extracted pills (`Samsung UA43TU8000KXXL` · `43" CY-BT043HGPV1H`), plus toggleable `Upload/Use Sample` and editable fields if tapped.
  2. **Old Board Photo + Tap-to-Circle Marker**: interactive image frame where tapping anywhere places/moves the red highlight circle (`Burn + partial code BN41-0275?`) with zoom toggle and quick `"Mark burnt code"` prompt.
  3. **Voice Note + Quick Symptom Chips**: realistic animated audio waveform player/recorder toggle (`0:09` voice note with instant plain-text transcript + `"Hold to Record"` simulated capture) and 1-tap symptom chips (`No Display`, `2x Red Blink`, `Burnt HDMI IC`, `Same 43" Panel FW`).
  4. **Progressive Disclosure**: `"Add Connector & Pinout Clues (Optional)"` expandable drawer (`51-pin LVDS`, `12-pin PSU`, `Single T-Con Ribbon`, `3x HDMI`).
  5. Primary CTA: `"Send Request to Suppliers"` → dispatches `SUBMIT_REQUEST`.

- [ ] **Step 1: Implement `src/components/technician/CaptureScreen.tsx`**
- [ ] **Step 2: Verify `npx tsc --noEmit` passes**

---

### Task 6: Technician Offers Comparison Screen (`OffersScreen.tsx`)

**Files:**
- Create: `src/components/technician/OffersScreen.tsx`

**Interfaces:**
- Consumes: `useRepairJob()` (`state.offers`, `state.capture`, `state.holdOrder`, `dispatch`)
- Produces:
  - Compact Job Reference Strip at top (`UA43TU8000 · Panel CY-BT043 · Partial BN41-0275?`) with `"Edit"` link back to Capture.
  - **No cart, no catalogue grid.** Two dedicated Verification Offer Cards:
    - **Card 1 — Metro TV Parts (`₹2,950`)**: shows board thumbnail, `Bench Tested` pill, `1 Check Needed` (or `Verified Fit` green pill once panel/boot check is answered), 3 mini trust-check indicators (`Visual Match`, `Donor Panel`, `Boot Proof`), and primary button `"Compare & Verify Fit"`.
    - **Card 2 — Lakshmi Spares (`₹2,150`)**: clearly calls out **"₹800 cheaper — High Risk"**, `No Board Photo`, `Untested`, `No Return`, plus 1-tap `"Ask for Board Photo & Test Proof"` button (or `"Inspect Reply"` if Lakshmi responds in Supplier View).
  - Live banner whenever a verification check ping is waiting on a supplier, with 1-tap shortcut `"Switch to Supplier View to Reply →"` for smooth live demos.

- [ ] **Step 1: Implement `src/components/technician/OffersScreen.tsx`**
- [ ] **Step 2: Verify `npx tsc --noEmit` passes**

---

### Task 7: Visual Board Inspector, Pinout Drawer, Uncertainty Resolution & Safe-Hold

**Files:**
- Create: `src/components/technician/InspectorScreen.tsx`
- Create: `src/components/technician/CustomerQuoteModal.tsx`

**Interfaces:**
- Consumes: `useRepairJob()`, `BOARD_HOTSPOTS`, `PINOUT_SPEC_ROWS`
- Produces:
  - **Visual Board Compare Panel**:
    - Toggle: `Side-by-Side` vs `Split Overlay / Hotspot Zoom`
    - Renders **Your Old Board** (`/assets/old-board-burnt.png`) and **Supplier Board** (`/assets/supplier-b-board.png` or empty placeholder if inspecting Lakshmi without photo) with 4 numbered clickable hotspot pins (`1 Sticker`, `2 LVDS`, `3 Power`, `4 HDMI`).
    - Clicking any hotspot highlights that region on both photos and shows a crisp comparison note (`Your old board` vs `Supplier board` + `Why it matters`).
  - **"Beyond the Photo" 3 Plain Trust Checks**:
    1. `Donor TV / Panel Firmware` (`Needs Check` amber → `43" CY-BT043 Confirmed` green when answered)
    2. `Working Bench Test Proof` (expandable proof thumbnail showing `/assets/boot-test-proof.png` + `/assets/lvds-closeup.png` once answered)
    3. `Fit & Return Protection` (`48-hr plug & boot guarantee` vs `No returns`)
  - **Expandable "Pinout & Board Specs (Power Users)" Accordion**:
    - Compares `Bare PCB vs Assembly BOM/FW`, `LVDS Pinout & Vcc-Panel Rail`, `PSU CNM803 Harness`, and `Bench Measured Rails`.
  - **Uncertainty Guardrail & Safe-Order Bottom Bar**:
    - If `donorPanelConfirmed` is still null or photo missing: prominent amber box **"Don't guess with customer's money"** with 1-tap button **"Ask: Confirm 43\" Panel & Show Lit Screen"** (plus secondary **"Ask LVDS Pin-1 Photo"**) and a helpful demo hint `"Flip to Supplier View to answer live"`.
    - Once verified (or when tech chooses protected option): **"Lock Fit-Check Hold (Pay After 48h Boot Check)"** (zero upfront risk!) + **"Show Quote to Customer"** opening `CustomerQuoteModal.tsx` (WhatsApp-ready plain explanation comparing ₹2,950 verified vs ₹2,150 unverified risk).
    - After holding: crisp **Fit-Check Hold Confirmed** ticket card (`Hold ID #MND-4821`, 48h boot protection active, next steps).

- [ ] **Step 1: Implement `CustomerQuoteModal.tsx` and `InspectorScreen.tsx`**
- [ ] **Step 2: Verify `npx tsc --noEmit` passes**

---

### Task 8: Supplier Board Identification & Fast Reply Screen (`SupplierScreen.tsx`)

**Files:**
- Create: `src/components/supplier/SupplierScreen.tsx`

**Interfaces:**
- Consumes: `useRepairJob()` (`state.capture`, `state.offers`, `state.activeSupplierTab`, `dispatch`)
- Produces:
  - Supplier persona pill tabs at top: `Metro TV Parts` | `Lakshmi Spares` (shows badge if a tech verification ping arrived).
  - **Structured "Board Identification Card"** showing exactly what helps a supplier match the right board:
    - TV Model + **Panel Code** (`CY-BT043HGPV1H`) prominently flagged (`Important: 43" panel firmware required`)
    - Tech's old board photo with the **red circle callout** on `BN41-0275?`
    - Tech's **voice note playback + transcript** + symptom & connector clue chips (`51-pin LVDS`, `12-pin PSU`)
  - **Incoming Verification Check Alert** (when Tech tapped "Ask 1 Check"):
    - For `Metro TV Parts`: 1-tap CTA **"Confirm 43\" Panel & Attach Live Screen Proof"** (immediately updates donor panel `43" CY-BT043HGPV1H`, attaches `boot-test-proof.png` & `lvds-closeup.png`, marks check `answered`, and shows a `"Back to Technician View →"` button).
    - For `Lakshmi Spares`: 1-tap CTA **"Upload Board Photo & Add 48h Return"** (or keep unverified to contrast risky vs verified!).
  - **Editable Quick Quote Controls**: Price (`₹`), Assembly sticker input (`BN94-15759A`), toggles for `Board Photo Attached`, `Bench Tested`, `48-hr Fit Return`, and `"Update Offer"`.

- [ ] **Step 1: Implement `src/components/supplier/SupplierScreen.tsx`**
- [ ] **Step 2: Verify `npx tsc --noEmit` and `npm run build` pass**

---

### Task 9: Final Verification, Browser Walkthrough & Submission Note

**Files:**
- Create: `SUBMISSION_NOTES.md` (containing the requested short note: most important design decision + one assumption to test with a real technician + 5-minute walkthrough script)

**Interfaces:**
- Produces: clean verified production build (`npm run build`), passing reducer unit tests (`npm test`), full interactive browser check across all screens at `390×844` mobile & desktop frame, and concise submission notes.

- [ ] **Step 1: Write `SUBMISSION_NOTES.md`**
- [ ] **Step 2: Run full `npx tsc --noEmit`, `npm test`, and `npm run build`**
- [ ] **Step 3: Launch dev/preview server and verify complete Technician ↔ Supplier repair walkthrough in browser**
