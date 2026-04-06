# Design System Strategy: The Digital Mirage (Triply)

## 1. Overview & Creative North Star
The Creative North Star for Triply is **"The Digital Mirage."** 

This design philosophy rejects the rigid, cold, and blue-heavy aesthetic of traditional tech apps. Instead, it seeks to create a "warm sanctuary" for the traveler. It is luxurious not through gold and marble, but through **space, texture, and refined earth tones.** It is minimal, yet feels deeply human and organic.

## 2. Core Principles
*   **Warm Minimalism:** Every element must earn its place. Use generous whitespace (sand) to let the content (the oasis) breathe.
*   **Tactile Digitalism:** Interfaces should feel like they have a physical presence. Use soft shadows, organic corners (12px), and subtle gradients to mimic the shift of light on dunes.
*   **Monochromatic Depth:** Rely heavily on shades of Sand and Obsidian rather than a rainbow of colors. Let the Terracotta act as the single point of energy and action.
*   **Editorial Luxury:** Typography should feel like a high-end travel magazine. Use serif headlines to establish authority and a sophisticated "concierge" voice.

## 3. Visual Language

### Color Strategy (Desert Oasis)
*   **Primary Accent:** `#B35C44` (Terracotta). This is our only active color. It represents heat, life, and the human touch. Use it for CTAs, active states, and critical branding.
*   **Neutral Foundation:**
    *   **Light:** `#F9F4F1` (Soft Sand) and `#FFFFFF` (Pure White).
    *   **Dark:** `#1E1B18` (Deep Obsidian) and `#2D2926` (Elevated Ash).
*   **Rule of Color:** Never introduce blue or harsh secondary colors. Statuses (Active/Planned/Completed) should use muted, earth-inspired tones like Sage and Stone.

### Color Tokens
| Token | Light Mode | Dark Mode |
|---|---|---|
| Background | `#F9F4F1` Soft Sand | `#1E1B18` Deep Obsidian |
| Surface (Cards) | `#FFFFFF` Pure White | `#2D2926` Elevated Ash |
| Border | `#EAE2D8` Light Linen | `#3D3833` Dark Slate |
| Primary Accent | `#B35C44` Terracotta | `#B35C44` Terracotta (same) |
| Primary Hover | `#94442E` Deep Clay | `#D17C65` Light Terracotta |
| Text Primary | `#4F4634` Earthy Charcoal | `#F9F4F1` Soft Sand |
| Text Muted | `#8E8472` Warm Stone | `#A39B8E` Muted Pebble |
| Active Status | `#6D8B74` Sage Green | `#6D8B74` Sage Green |
| Planned Status | `#B35C44` Terracotta | `#B35C44` Terracotta |
| Completed Status | `#A39B8E` Stone | `#A39B8E` Stone |

### Typography (Editorial Sophistication)
*   **Serif (Headlines):** *Playfair Display*. Used for the "Triply" wordmark and main screen titles. It evokes tradition and high-end hospitality.
*   **Sans-Serif (Body/UI):** *Inter*. Used for all functional UI elements, maps, and body copy. It ensures the AI-first nature of the app feels modern and readable.
*   **Letter Spacing:** All-caps labels and section headers should have a `+0.02em` tracking to enhance the premium feel.
*   **Scale:**
    *   Display: 3rem / 700 weight / Playfair Display
    *   H1: 2rem / 700 / Playfair Display
    *   H2: 1.5rem / 600 / Playfair Display
    *   H3: 1.125rem / 600 / Inter
    *   Body: 1rem / 400 / Inter
    *   Label: 0.875rem / 500 / Inter
    *   Caption: 0.75rem / 400 / Inter + 0.05em tracking

### Shape & Form
*   **Card Radius:** `12px` (Organic but structured)
*   **Button Radius:** `8px` (Slightly sharper for a professional tool feel)
*   **Chip Radius:** `24px` (Pill-shaped for a friendly, interactive touch)
*   **Shadows:**
    *   Light mode: `0 2px 16px rgba(79,70,52,0.08)` — warm-tinted to mimic natural sunlight
    *   Dark mode: No shadows. Use border `#3D3833` and tonal surface shifts for separation.

### Category Pill Colors
| Category | Background | Text |
|---|---|---|
| Food | `#E8A045` (Amber) | White |
| Culture | `#9B7FBD` (Muted Lavender) | White |
| Transport | `#8E8472` (Warm Stone) | White |
| Accommodation | `#5B8A8A` (Muted Teal) | White |
| Leisure | `#6D8B74` (Sage Green) | White |

## 4. Component Patterns

### Buttons
*   **Primary:** Terracotta fill `#B35C44`, white label, Deep Clay on hover `#94442E`. Radius `8px`.
*   **Secondary:** Terracotta outline, terracotta label, transparent fill.
*   **Ghost:** No border, terracotta label only. For low-emphasis actions.

### Cards
*   White / Elevated Ash surface. 12px radius. Warm shadow (light) or border-only (dark).
*   No 1px horizontal dividers inside cards — use vertical whitespace instead.
*   Images inside cards have a 4px internal margin to feel "mounted."

### Chips & Pills
*   Always pill-shaped (24px radius).
*   Selected: Terracotta fill, white label.
*   Unselected: Linen bg `#EAE2D8` (light) / Elevated Ash `#2D2926` (dark), muted text.

### Input Fields
*   Enclosed container (not bottom-line-only). Surface `#FFFFFF` / `#2D2926`. 8px radius.
*   Focus ring: `2px solid #B35C44`.
*   Placeholder text in Warm Stone `#8E8472`.

## 5. Interaction & Tone

### The AI Voice (Concierge)
The AI doesn't just display data — it "recommends with intention." Use words like:
*   "Curate" not "Search"
*   "Discover" not "Find"
*   "Retreat" not "Hotel"
*   "Journey" not "Trip"
*   "Build your journey →" not "Submit"

### Transitions
Movements should be fluid and unhurried, reflecting the "slow travel" movement:
*   Page transitions: `300ms ease-out`
*   Card hover: `150ms ease`
*   No jarring pops or harsh flashes.

## 6. Layout Strategy

### Desktop (1280px+)
*   Focuses on **immersion**: Large maps, side-by-side comparisons, editorial layouts.
*   Max content width: `1200px`, centered.
*   Two-column layout on Itinerary: 58% content / 42% sticky map.
*   Top navigation bar with wordmark + links + dark mode toggle.

### Mobile (< 768px)
*   Focuses on the **companion experience**: High-utility bottom navigation, sticky headers, quick-action chat bubbles.
*   Bottom tab bar: Journey | Trips | Wallet | Preferences.
*   Full-width elements, 16px horizontal padding.
*   Map as a compact sticky strip (160px height) above content.
*   Floating Action Button (terracotta) for primary contextual actions.

## 7. Dark Mode
*   Implemented via Tailwind `darkMode: 'class'` — toggling `dark` class on `<html>`.
*   Toggle persisted in `localStorage`.
*   Terracotta `#B35C44` is **identical** in both modes for brand consistency.
*   No pure black — use Deep Obsidian `#1E1B18` for backgrounds.
*   No shadows in dark mode — rely on border `#3D3833` and surface tiers for depth.
