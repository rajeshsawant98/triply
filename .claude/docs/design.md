# Design System: The Oasis Narrative

## 1. Overview & Creative North Star
**Creative North Star: The Digital Sanctuary**

Triply is a premium, AI-first travel concierge. The design philosophy, "The Oasis Narrative," rejects the sterile, high-velocity nature of traditional travel apps. It seeks to create a "warm sanctuary"—luxurious through space, texture, and refined minimalism.

### Core Principles
- **Warm Minimalism:** Use generous whitespace ("the sand") to let content ("the oasis") breathe. Avoid clutter.
- **Tactile Digitalism:** Interfaces should feel physical. Use soft shadows in light mode, organic 12px card corners, and 8px button corners.
- **Monochromatic Depth:** Rely on a primary neutral (Sand/Obsidian) with a single, high-energy action color (Siemens Teal).
- **Editorial Luxury:** Typography should feel like a high-end travel magazine. Use serif headlines (Playfair Display) for authority and a sophisticated "concierge" voice.

---

## 2. The Strict Two-Color Palette
The interface uses a monochromatic foundation with a single vibrant action accent. **Do not introduce secondary colors (blues, reds, ambers, greens, etc.) unless absolutely necessary for critical errors.**

### Action Primary
- **Siemens Teal:** `#008C95` — Tailwind token: `teal`
  - Hover: `#006F76` — token: `teal-hover`
  - Light variant: `#33A9B0` — token: `teal-light`
  - *Usage:* Primary CTAs, active nav states, map markers, focus rings, links, all interactive elements.

### Light Mode (Soft Sand Foundation)
| Role | Value | Token |
|---|---|---|
| Background | `#F9F4F1` | `sand` |
| Surface (cards) | `#FFFFFF` | white |
| Border/Divider | `#EAE2D8` | `linen` |
| Text (Primary) | `#1E1B18` | `obsidian` |
| Text (Muted) | `#8E8472` | `stone` |

### Dark Mode (Deep Obsidian Foundation)
| Role | Value | Token |
|---|---|---|
| Background | `#1E1B18` | `obsidian` |
| Surface (cards) | `#2D2926` | `ash` |
| Border/Divider | `#3D3833` | `slate` |
| Text (Primary) | `#F9F4F1` | `sand` |
| Text (Muted) | `#A39B8E` | `pebble` |

---

## 3. Typography
- **Serif (Headlines):** *Playfair Display*. Branding ("Triply"), main page titles, editorial callouts. Weight: 700.
- **Sans-Serif (Body/UI):** *Inter*. All functional UI elements, labels, body copy. Weight: 400 body, 500/600 labels.
- **Styling:** All-caps labels and section headers use `+0.02em` letter spacing.

---

## 4. Implementation Guidelines

### Layout & Spacing
- **Grid:** 8px base grid.
- **Whitespace:** Aggressive. Use `p-8` or `p-12` for main containers. Let elements breathe.
- **Corner Radius:** Cards/containers `12px` (`rounded-card`), Buttons `8px` (`rounded-btn`), Chips/Pills `24px` (`rounded-chip`).

### Component Logic

**Buttons**
- Primary: `bg-teal text-white`, hover `bg-teal-hover`
- Secondary/Outline: `border border-teal text-teal`, no fill
- Ghost: no border, `text-teal`

**Cards**
- Light mode: white surface, shadow `0 8px 32px rgba(79,70,52,0.08)` (`shadow-warm` / `shadow-warm-md`)
- Dark mode: `bg-ash` surface, `border border-slate`. No shadow.

**Navigation**
- Desktop: fixed top bar with glassmorphism (`backdrop-blur`)
- Mobile: fixed bottom navigation bar

**Category Pills / Badges**
- Use teal tonal fills (`bg-teal/10`, `bg-teal/20`, etc.) with `text-teal`
- For non-action/muted categories: `bg-stone/20 text-stone`
- No amber, sage, purple, or other hues

### Shadows
- Light mode: `rgba(79, 70, 52, 0.08)` — warm-tinted to mimic desert light
- Dark mode: no shadows; use border separation (`slate`) and tonal shifts (`ash` on `obsidian`)

---

## 5. Visual Baseline References
Reference these screen IDs on the Stitch canvas:
- **Home:** `SCREEN_51` (Light), `SCREEN_38` (Dark)
- **Itinerary:** `SCREEN_23` (Light), `SCREEN_52` (Dark)
- **Wallet:** `SCREEN_41` (Light), `SCREEN_54` (Dark)
