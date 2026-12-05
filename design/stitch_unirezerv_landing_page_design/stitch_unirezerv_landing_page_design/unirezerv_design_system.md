---
name: "UniRezerv Institutional SaaS"
description: "Enterprise university room and equipment reservation platform design system built for clarity, institutional control, and Azerbaijani typography."
---

## Overview

UniRezerv is an institutional SaaS platform developed by İSV Group (Baku Engineering University students) to modernize university room and equipment reservations. The visual language communicates trust, administrative control, clarity, and technological reliability—designed specifically for university leadership, rectors, vice-rectors, and department heads.

The aesthetic follows a **Corporate / Modern** and **Minimalist Enterprise SaaS** direction: alternating deep navy (`#0B1030`) and crisp light (`#FFFFFF` / `#F4F7FF`) sections establish strong visual rhythm, while generous whitespace, structured grids, and realistic product mockups replace generic marketing decoration.

## Colors

The palette is anchored to UniRezerv's institutional red-and-charcoal identity:

- **Primary Red (`primary: #C62828`):** Used for primary action buttons, active sidebar items, selected tabs, and key interactive highlights.
- **Secondary Red (`secondary-red: #E53935`):** Used for secondary red accents and interactive states.
- **Accent Red (`accent-cyan: #FF6B6B`, `accent-red: #FF6B6B`):** Used sparingly for small accents, indicator dots, and dark-mode highlights.
- **Dark Background (`navy: #1C1C24`, `navy-elevated: #25252D`):** Used for dark mode surfaces and high-contrast dark badges.
- **Surfaces (`surface: #FFFFFF`, `surface-light: #F8F8FA`):** Crisp white and neutral light-grey backgrounds ensure high readability and clean section separation.
- **Primary & Secondary Text (`on-surface: #25252D`, `secondary-text: #737380`):** High-contrast charcoal for headings/body and muted slate-grey for supporting metadata.
- **Borders & Hover (`border-subtle: #E5E5EB`, `blue-tint: #FCEAEA`):** Thin neutral borders and soft light-red hover/active highlights.

```yaml
colors:
  primary: "#C62828"
  on-primary: "#FFFFFF"
  primary-hover: "#A61E1E"
  on-primary-hover: "#FFFFFF"
  secondary-red: "#E53935"
  navy: "#1C1C24"
  on-navy: "#FFFFFF"
  navy-elevated: "#25252D"
  on-navy-elevated: "#FFFFFF"
  navy-surface-soft: "#2E2E38"
  on-navy-surface-soft: "#FFFFFF"
  navy-muted: "#A3A3B2"
  accent-cyan: "#FF6B6B"
  on-accent-cyan: "#1C1C24"
  accent-red: "#FF6B6B"
  surface: "#FFFFFF"
  on-surface: "#25252D"
  surface-light: "#F8F8FA"
  on-surface-light: "#25252D"
  secondary-text: "#6E6E7B"
  border-subtle: "#E5E5EB"
  border-light: "#EFEFF4"
  border-dark: "#32323D"
  blue-tint: "#FCEAEA"
  on-blue-tint: "#25252D"
  cyan-tint: "#FDE8E8"
  on-cyan-tint: "#25252D"
  hover-bg: "#FCEAEA"
```

## Typography

All typography uses **Inter** for clean institutional legibility and **IBM Plex Mono** for structured identifiers (priority codes `P1–P5`, step numbers `01–04`, room/time slots). Both fonts provide complete Azerbaijani Latin Extended character support (`ə, ğ, ı, ö, ü, ç, ş, İ`).

- **Display & Headings:** Tight tracking and bold weight establish authoritative hierarchy (`display-hero` at 64px desktop, `headline-lg` at 40px desktop, with `-mobile` counterparts <= 32px).
- **Body Copy:** Generous 16–18px sizing with ~1.55 line-height for effortless scanning by decision-makers.
- **Small Labels:** 12px uppercase with `1.2px` letter spacing for section eyebrows.
- **Numbers:** Use `tabular-nums` on all statistics, percentages, calendar times, and table cells.

```yaml
typography:
  display-hero:
    fontFamily: "Inter"
    fontSize: 64px
    fontWeight: 700
    lineHeight: 72px
    letterSpacing: -1.5px
  display-hero-mobile:
    fontFamily: "Inter"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.8px
  headline-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: -0.4px
  title-lg:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 25px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 1.2px
  mono-sm:
    fontFamily: "IBM Plex Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.5px
```

## Layout & Spacing

The website uses a **Fixed-Max-Width Grid** (`max-w-7xl` / `1280px`) on desktop with generous section vertical padding (`64px–96px`) and comfortable horizontal page margins (`24px` mobile, `32px` tablet, `48px` desktop).

- **Alternating Rhythm:** Dark navy (`#0B1030`) and light (`#FFFFFF` / `#F4F7FF`) sections alternate intentionally to separate narrative chapters.
- **Varied Composition:** Split layouts, 2×2 grids, horizontal timelines, vertical priority hierarchies, technical diagrams, comparison tables, and realistic dashboard mockups prevent repetitive card grids.
- **Responsive Reflow:** Multi-column splits collapse to single-column stacks on mobile; horizontal timelines (Process, Roadmap) transform into vertical timelines; the comparison table scrolls horizontally on small viewports.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  section: 96px
```

## Elevation & Depth

Depth is conveyed through **low-contrast outlines and subtle tonal layering** rather than heavy drop shadows:

- **Light Surfaces:** Cards and product mockups use `1px` borders (`border-subtle`) paired with soft ambient shadows (`shadow-sm` / `shadow-lg` tinted toward navy).
- **Dark Surfaces:** Elevated panels on `#0B1030` step up to `navy-elevated` (`#131A45`) with `1px` `border-dark` (`#1E2756`) outlines.
- **No Glassmorphism:** Solid, crisp surfaces are preferred for institutional clarity (the sticky navbar uses a clean solid/translucent transition without heavy blur gimmicks).

## Shapes

Consistent **14px–18px** corner radii give the interface a modern, approachable yet authoritative SaaS feel:

- **Cards & Mockup Panels:** `16px` (`rounded-md`) or `18px` (`rounded-lg`).
- **Buttons & Inputs:** `14px` (`rounded`) with a minimum height of `44px` for comfortable touch and desktop interaction.
- **Status Pills & Badges:** `9999px` (`rounded-full`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 14px
  md: 16px
  lg: 18px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is restrained, crisp, and purposeful:

- **Interactive States:** Hover, active, and keyboard-focus (`focus-visible`) states respond within `150ms` using `transform`, `opacity`, and color transitions.
- **Section Transitions:** Subtle fade-in (`250ms`) on scroll without distracting parallax or looping animations.
- **Dashboard Micro-interactions:** Interactive tab/filter toggles and hover highlights on calendar slots.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Language:** Entirely in Azerbaijani with accurate diacritics (`ə, ğ, ı, ö, ü, ç, ş, İ`).
- **Tone:** Concise, professional, institutional, and friendly. No exaggerated marketing claims or buzzwords.
- **Factual Integrity:** Clearly distinguish conceptual mockups, planned roadmap targets, and preliminary survey data (70% · 21/30 BMU) with their exact disclaimers. Never invent statistics, partnerships, or completed pilots.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
