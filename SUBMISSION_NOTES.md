# Mendora Assignment — Submission Notes & 5-Minute Walkthrough

## 1. Most Important Design Decision
**Separating "What Your Eyes Verify" from "What a Photo Can't Show" (plus a Safe-Hold Guardrail)**

Two Samsung `BN41-02756B` motherboards can look 100% identical in a photograph and still fail on the customer's TV because of **invisible firmware/panel mismatches** (e.g., a board pulled from a `50"` panel driving a `43"` `CY-BT043` panel upside-down or solarized), burnt paper assembly stickers (`BN94-`), or unverified HDMI/eMMC faults.

Instead of building a SKU catalogue or trustless percentage score, I structured the flow around three complementary layers:
1. **Low-Friction Capture (`CaptureScreen`):** Technicians less comfortable with apps snap the **TV + LCD panel sticker** (capturing the panel ID suppliers actually need), tap the old board photo to **circle the burnt/partial code**, and record a **voice note + symptom chips**—zero SKU typing.
2. **Visual + Beyond-the-Photo Verification (`InspectorScreen`):** Side-by-side 4-hotspot comparison (`Sticker`, `51-pin LVDS`, `12-pin PSU`, `HDMI/Ports`) paired with three plain-language checks (**Donor Panel FW**, **Live Lit-Screen Proof**, **48-hr Fit Return**) plus an expandable **Pinout & Board Specs** drawer for experienced techs.
3. **Resolving Uncertainty Without Risking Customer Cash:** When Metro TV Parts (`₹2,950`) has photo + bench test proof but hasn't confirmed the `43"` donor panel yet, the tech doesn't have to gamble on Lakshmi's `₹2,150` untested quote or pay blind—they send a **1-tap visual/panel check**, confirm live via the **Supplier View**, and lock a **Fit-Check Hold** (`₹0` upfront until boot check).

---

## 2. One Assumption to Test With a Real Technician
**Assumption:** *When a technician has a partial board code and needs a replacement, they are willing to spend an extra 30 seconds capturing the TV's back panel/T-Con sticker (`CY-BT043...`) and tapping one verification check rather than calling 3–4 local spare shops on WhatsApp/phone for the cheapest quote.*

**How I would test it with 5 real TV repair technicians:**
- Hand them a real faulty TV mainboard with a scratched/burnt `BN94` sticker on the bench and watch them use the Capture → Compare → Hold flow unassisted.
- Measure:
  1. Do they understand *why* the LCD panel sticker photo matters before sending, or do they skip it?
  2. When comparing `₹2,150` (no photo, untested) vs `₹2,950` (tested + 1 check needed), does the **1-tap check + Fit-Check Hold** give them enough confidence to justify the `₹800` difference to a customer—or do they still pick up the phone to negotiate directly?

---

## 3. 5-Minute Repair Job Walkthrough Script
1. **Start on Technician → Capture (`1. Capture`):** Show how a low-app-comfort tech shares **TV back + panel sticker** (`UA43TU8000KXXL` / `CY-BT043HGPV1H`), taps the old board photo to circle the burnt/partial code (`BN41-0275?`), plays the **9s voice note**, and optionally opens **Connector & Pinout Clues** (`51-pin LVDS`, `12-pin PSU`) → tap **"Send Board Request to Suppliers"**.
2. **Compare Two Offers (`2. Offers`):** Contrast **Lakshmi Spares (`₹2,150`)** flagged *High Risk — No Photo · Untested · No Returns* vs **Metro TV Parts (`₹2,950`)** flagged *Photo + Tested · 1 Check Needed*. Tap **"Compare Board & Verify Fit"** on Metro.
3. **Inspect & Surface Uncertainty (`3. Verify`):** Tap through the 4 visual board hotspots (`Sticker`, `LVDS`, `Power`, `HDMI` + `Zoom Hotspot` toggle), open **"Pinout & Board Specs (Power Users)"**, then show the **Beyond the Photo** gap (`Donor 43" Panel unconfirmed`). Tap **"Ask: Confirm 43\" Panel & Lit Screen Proof"**.
4. **Flip to Supplier Mode (top switcher):** Switch to **Supplier (`1`)** to show the exact **Board Identification Card** Metro TV Parts receives (critical `43" CY-BT043` panel badge, circled burnt photo, voice transcript) and tap **"Confirm 43\" Panel & Attach Live Screen Proof"** (attaches `/assets/boot-test-proof.png` & `/assets/lvds-closeup.png`).
5. **Switch Back & Safe-Hold:** Tap **"Switch Back to Technician View"** → inspect the attached lit-screen HDMI test & LVDS Pin-1 close-up → tap **"Lock Fit-Check Hold (Pay After 48h Boot Check)"** and **"Show Quote to Customer"** (WhatsApp-ready customer justification).

