# Design System & Token Architecture — Interview AI

**Document Version:** 2.0.0  
**Status:** Approved Design System Specification (Phase 2)  
**Author:** Lead Product Architect & Senior Full-Stack Engineer  

---

## 1. Design Vision & Aesthetic Principles

Interview AI is built with an **editorial Light Theme** tailored for high-stakes focus, professional clarity, and modern elegance.

### The 5 Visual Commandments:
1. **Light & Airy Canvas:** Primary canvas uses an off-white `#FAFAF9` tone to prevent eye fatigue, paired with crisp `#FFFFFF` cards and subtle `#F5F5F3` secondary surfaces.
2. **Editorial Hierarchy Over Clutter:** Typography (Inter / Geist) drives structural hierarchy. We rely on whitespace and clean typography rather than heavy borders or colored container boxes.
3. **Restrained Accentuation:** Brand soft indigo/violet (`#635BFF`) is used strictly for primary calls-to-action, audio active states, and score milestones.
4. **Distraction-Free Immersion:** During the live interview, standard navigational sidebars and global chrome are hidden. The interface highlights only the AI presence, live transcript, timer, and audio controls.
5. **No AI Clichés:** Strictly no dark neon themes, glowing floating spheres, or robotic decorative gimmicks.

---

## 2. Semantic Token System

### 2.1 Complete CSS Custom Properties
```css
:root {
  /* Canvas & Background Surfaces */
  --bg-app: #FAFAF9;
  --bg-surface: #FFFFFF;
  --bg-surface-secondary: #F5F5F3;
  --bg-surface-hover: #F0F0EE;
  --bg-surface-active: #EBEBE7;

  /* Borders & Dividers */
  --border-subtle: #E8E8E5;
  --border-default: #DCDCD8;
  --border-strong: #C4C4BE;
  --border-focus: #635BFF;

  /* Typography Colors */
  --text-primary: #18181B;     /* Zinc 900 */
  --text-secondary: #71717A;   /* Zinc 500 */
  --text-muted: #A1A1AA;       /* Zinc 400 */
  --text-inverse: #FFFFFF;
  --text-accent: #534BE8;

  /* Brand / Primary Accent (Soft Indigo) */
  --primary: #635BFF;
  --primary-hover: #534BE8;
  --primary-active: #453ECD;
  --primary-soft: #EEECFF;
  --primary-border: #D8D4FF;

  /* Status Tokens */
  --success: #059669;
  --success-soft: #ECFDF5;
  --success-border: #A7F3D0;

  --warning: #D97706;
  --warning-soft: #FFFBEB;
  --warning-border: #FDE68A;

  --error: #DC2626;
  --error-soft: #FEF2F2;
  --error-border: #FECACA;

  /* Elevation Shadows (Ultra-Subtle) */
  --shadow-xs: 0 1px 2px 0 rgba(24, 24, 27, 0.03);
  --shadow-sm: 0 1px 3px 0 rgba(24, 24, 27, 0.05), 0 1px 2px -1px rgba(24, 24, 27, 0.03);
  --shadow-md: 0 4px 6px -1px rgba(24, 24, 27, 0.04), 0 2px 4px -2px rgba(24, 24, 27, 0.02);
  --shadow-lg: 0 10px 15px -3px rgba(24, 24, 27, 0.04), 0 4px 6px -4px rgba(24, 24, 27, 0.02);
  --shadow-modal: 0 20px 25px -5px rgba(24, 24, 27, 0.08), 0 8px 10px -6px rgba(24, 24, 27, 0.04);

  /* Radius System */
  --radius-xs: 4px;
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 20px;
  --radius-full: 9999px;
}
```

---

## 3. Tailwind CSS Shared Configuration (`tailwind.config.ts`)

```typescript
import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        app: 'var(--bg-app)',
        surface: {
          DEFAULT: 'var(--bg-surface)',
          secondary: 'var(--bg-surface-secondary)',
          hover: 'var(--bg-surface-hover)',
          active: 'var(--bg-surface-active)',
        },
        border: {
          subtle: 'var(--border-subtle)',
          DEFAULT: 'var(--border-default)',
          strong: 'var(--border-strong)',
        },
        primary: {
          DEFAULT: 'var(--primary)',
          hover: 'var(--primary-hover)',
          active: 'var(--primary-active)',
          soft: 'var(--primary-soft)',
          border: 'var(--primary-border)',
        },
        zincText: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        status: {
          success: 'var(--success)',
          'success-soft': 'var(--success-soft)',
          warning: 'var(--warning)',
          'warning-soft': 'var(--warning-soft)',
          error: 'var(--error)',
          'error-soft': 'var(--error-soft)',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        xs: 'var(--shadow-xs)',
        sm: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        modal: 'var(--shadow-modal)',
      },
      borderRadius: {
        xs: 'var(--radius-xs)',
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
      },
    },
  },
  plugins: [],
};

export default config;
```

---

## 4. Typography Hierarchy & Rules

| Scale | Size | Line Height | Tracking | Weight | Semantic Application |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-2xl` | 2.5rem (40px) | 1.15 | -0.025em | 600 (SemiBold) | Landing page hero headline, Main Scorecard Total |
| `heading-xl` | 1.875rem (30px) | 1.25 | -0.02em | 600 (SemiBold) | Dashboard welcome, Interview title |
| `heading-lg` | 1.5rem (24px) | 1.3 | -0.015em | 600 (SemiBold) | Card section headers, Modal titles |
| `heading-md` | 1.125rem (18px) | 1.4 | -0.01em | 500 (Medium) | Lesson titles, Metric sub-headers |
| `body-editorial` | 1.0625rem (17px) | 1.65 | 0em | 400 (Regular) | Live Interview Transcript utterances, Lesson Markdown |
| `body-default` | 0.9375rem (15px) | 1.5 | 0em | 400 (Regular) | Form controls, Table items, Standard UI text |
| `caption` | 0.8125rem (13px) | 1.4 | +0.01em | 500 (Medium) | Timestamps, Badges, Status pills |

---

## 5. Reusable Component Specifications

### 5.1 Button Component (`<Button />`)
- **Variants:**
  - `primary`: Background `--primary`, Text `#FFFFFF`, Hover `--primary-hover`.
  - `secondary`: Background `--bg-surface`, Border `1px solid --border-default`, Text `--text-primary`, Hover `--bg-surface-hover`.
  - `ghost`: Background `transparent`, Text `--text-secondary`, Hover `--bg-surface-secondary`.
  - `danger`: Background `--error-soft`, Border `1px solid --error-border`, Text `--error`, Hover `bg-red-100`.
- **Sizes:** `sm` (32px height, 13px text), `md` (40px height, 15px text), `lg` (48px height, 16px text).
- **Motion:** `whileTap={{ scale: 0.98 }}` for tactile feedback.

### 5.2 Card Component (`<Card />`)
- **Structure:** `1px solid var(--border-subtle)`, Background `--bg-surface`, Radius `--radius-lg`, Shadow `--shadow-xs`.
- **Hoverable Variant:** Transition border color to `--border-default` and shadow to `--shadow-sm`.

### 5.3 Live Editorial Transcript Box (`<EditorialTranscript />`)
- **Layout:** Full-width container with vertical chronological stream.
- **Turn Layout:**
  - AI Turn: Left-aligned speaker badge (`AI Interviewer` in `--primary-soft` pill) + text in `var(--text-primary)`.
  - User Turn: Left-aligned speaker badge (`You` in `--bg-surface-secondary` pill) + text in `var(--text-secondary)`.
  - Interim Turn: Subtle italic text with pulsing typing caret `|`.

### 5.4 Audio Level Meter (`<AudioLevelMeter />`)
- Visual display: 12 vertical micro-bars (width: 3px, height: 16px, gap: 2px).
- Color: Green for normal speech level (-40dB to -12dB), Yellow for loud (-12dB to -3dB), Red for clipping (> -3dB).

### 5.5 Scorecard Metric Radial & Skill Gap Pill
- Scorecard Radial: SVG circular progress ring (Track: `--border-subtle`, Stroke: `--primary`, Center: bold numerical score).
- Skill Gap Pill: Tag with severity indicator (`High Gap`: Red dot + `--error-soft` bg; `Medium Gap`: Yellow dot + `--warning-soft` bg).

---

## 6. Motion System & Framer Motion Choreography

```
                       ┌────────────────────────────────┐
                       │   AI PRESENCE MOTION STATES    │
                       └───────────────┬────────────────┘
                                       │
        ┌──────────────────────────────┼──────────────────────────────┐
        │                              │                              │
        ▼                              ▼                              ▼
 ┌───────────────┐              ┌───────────────┐              ┌───────────────┐
 │   LISTENING   │              │   THINKING    │              │   SPEAKING    │
 ├───────────────┤              ├───────────────┤              ├───────────────┤
 │ • Slow pulse  │              │ • Subtle wave │              │ • Audio wave  │
 │ • Scale:      │              │ • Shift:      │              │ • Bar scaleY: │
 │   1.0 -> 1.04 │              │   -4px -> 4px │              │   0.3 -> 1.0  │
 │ • Duration:3s │              │ • Duration:1s │              │ • Reacts live │
 └───────────────┘              └───────────────┘              └───────────────┘
```

### Motion Code Variants:

```typescript
export const aiPresenceVariants = {
  listening: {
    scale: [1, 1.05, 1],
    opacity: [0.8, 1, 0.8],
    transition: {
      duration: 3.2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
  thinking: {
    rotate: [0, 180, 360],
    borderRadius: ['40%', '50%', '40%'],
    transition: {
      duration: 2.4,
      repeat: Infinity,
      ease: 'linear',
    },
  },
  speaking: (rms: number) => ({
    scale: 1 + Math.min(rms * 0.4, 0.25),
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 20,
    },
  }),
};

export const transcriptLineVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
  },
};
```

---

## 7. Universal UI State Modeling Matrix

Every frontend screen across Candidate and Admin applications implements four mandatory states:

| Screen / Feature | Loading State | Empty State | Error State | Active / Success State |
| :--- | :--- | :--- | :--- | :--- |
| **Dashboard** | Skeleton metric cards + feed shimmer | "No interviews yet" with primary "Start First Mock Interview" button | Retry banner with clear diagnostic message | Metric cards, performance chart, skill gap reminders |
| **Live Interview Studio** | Pre-flight audio & connection test progress indicator | N/A (Always launches configured session) | "Microphone disconnected / WebSocket failed" with instant reconnect button | Full-screen live studio, AI visual, live transcript, timer |
| **Scorecard & Results** | "Generating comprehensive evaluation..." progress step animation | "Evaluation pending synthesis" | "Failed to fetch results" with re-evaluate trigger | Overall score radial, technical breakdown, skill gaps, lesson links |
| **Learning Hub** | Grid card skeletons (title, badge, estimated time) | "All recommended skill gaps cleared! Practice more interviews." | Error toast with reload button | Course roadmap categorized by detected skill gaps |
| **Admin User List** | Table row pulse skeletons (6 rows) | "No users found matching query filter" | Table error alert with refresh button | Searchable, paginated user table with role badges |
