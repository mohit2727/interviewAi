# Design System & Token Architecture — Interview AI

**Document Version:** 1.0.0  
**Status:** Approved Architecture Blueprint (Phase 1)  

---

## 1. Aesthetic Direction & Principles

Interview AI follows a **refined editorial Light Theme** engineered for focus, clarity, and sophistication.

### Core Visual Principles:
- **Light, Warm & Spacious:** Off-white canvas (`#FAFAF9`) paired with crisp white card surfaces (`#FFFFFF`). Pure blinding white backgrounds are avoided for comfort during long practice sessions.
- **Editorial Typography:** High-contrast, clean sans-serif typography (Inter / Geist) providing clear information hierarchy without heavy graphic ornamentation.
- **Subtle, Purposeful Accent:** Soft violet/indigo (`#635BFF`) used selectively to indicate primary actions, active audio states, and progress milestones.
- **Zero AI Cliché:** No dark neon cyberpunk themes, no glowing orbs, no giant floating cards, and no excessive glassmorphism.

---

## 2. Semantic Design Tokens

```css
:root {
  /* Surface & Background */
  --bg-app: #FAFAF9;
  --bg-surface: #FFFFFF;
  --bg-surface-secondary: #F5F5F3;
  --bg-surface-hover: #F0F0EE;
  
  /* Borders & Dividers */
  --border-subtle: #E8E8E5;
  --border-strong: #D4D4D0;
  
  /* Typography */
  --text-primary: #18181B;     /* Deep Zinc 900 */
  --text-secondary: #71717A;   /* Zinc 500 */
  --text-muted: #A1A1AA;       /* Zinc 400 */
  --text-inverse: #FFFFFF;
  
  /* Primary Accent Brand (Soft Violet / Indigo) */
  --primary: #635BFF;
  --primary-hover: #534BE8;
  --primary-soft: #EEECFF;
  --primary-border: #D8D4FF;
  
  /* Functional / Status Tokens */
  --success: #059669;
  --success-soft: #ECFDF5;
  --warning: #D97706;
  --warning-soft: #FFFBEB;
  --error: #DC2626;
  --error-soft: #FEF2F2;
  
  /* Elevation Shadows (Subtle & Crisp) */
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.03);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -2px rgba(0, 0, 0, 0.03);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -4px rgba(0, 0, 0, 0.02);
  
  /* Radius */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 16px;
  --radius-full: 9999px;
}
```

---

## 3. Typography Scale & Hierarchy

| Token | Font Size | Line Height | Font Weight | Usage |
| :--- | :--- | :--- | :--- | :--- |
| `display` | 2.25rem (36px) | 1.15 | 600 (SemiBold) | Hero headlines, Score displays |
| `h1` | 1.75rem (28px) | 1.25 | 600 (SemiBold) | Primary page titles (Dashboard, Results) |
| `h2` | 1.375rem (22px) | 1.3 | 600 (SemiBold) | Section headers, Modal titles |
| `h3` | 1.125rem (18px) | 1.4 | 500 (Medium) | Card titles, Topic headers |
| `body-lg` | 1.0625rem (17px) | 1.6 | 400 (Regular) | Live transcript text, Lesson reading |
| `body` | 0.9375rem (15px) | 1.5 | 400 (Regular) | Standard UI body copy, Form inputs |
| `caption` | 0.8125rem (13px) | 1.4 | 500 (Medium) | Metadata, Badges, Timestamps |

---

## 4. Component Standards & Layout Guidelines

1. **Top Navigation (Candidate Web App):** Height 64px, frosted off-white background (`rgba(250, 250, 249, 0.85)` + `backdrop-filter: blur(8px)`), thin bottom border (`--border-subtle`).
2. **Cards:** Minimal border (`1px solid var(--border-subtle)`), background (`--bg-surface`), radius `12px`, padding `20px` or `24px`. No heavy drop shadows.
3. **Live Transcript Layout:**
   - AI Speaker label: Tag in `--primary-soft` with `--primary` text.
   - User Speaker label: Tag in `--bg-surface-secondary` with `--text-secondary` text.
   - Text spacing: `margin-bottom: 24px` per turn, crisp readable line-height (1.65).
4. **Motion System:**
   - Page transitions: Subtle fade-in (`opacity: 0 -> 1`, 200ms ease-out).
   - Buttons / Interactive elements: `whileTap={{ scale: 0.98 }}`, hover color transition (150ms).
   - AI Voice Indicator: Continuous subtle wave animation using Framer Motion SVG paths without jarring flashes.
