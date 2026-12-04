---
name: "Apex Academy Pro — Sports Academy Management System"
description: "A crisp, high-trust sports analytics and academy operations SaaS design system built on deep navy, royal blue, and clean light-mode surfaces."
---

## Overview

Apex Academy Pro is a desktop-first, responsive web application for managing a grassroots-to-competitive sports academy in Dumka, Jharkhand. It replaces physical notebooks with a structured, auditable digital platform for coaches, players, and scouts.

The visual language combines the authority of a professional sports analytics platform with the clarity of a modern SaaS admin dashboard. Every surface is designed for daily operational speed: high-contrast typography, scannable data tables, unambiguous semantic status badges (Ready vs. Not Ready, Present vs. Absent, Open vs. Closed/Locked), and calm, distraction-free spacing.

## Colors

The palette anchors on **Deep Navy** (`#101C35`) for structural navigation and primary authority, paired with **Royal Blue** (`#315EF5`) for interactive calls to action and active states, over a **Light Gray** (`#F5F7FB`) canvas and crisp **White** (`#FFFFFF`) cards.

- **Primary (`#101C35`):** Deep navy used for the persistent left sidebar, primary headings, and high-authority brand moments.
- **Secondary (`#315EF5`):** Royal blue reserved for primary action buttons, active navigation indicators, links, and focus rings.
- **Canvas & Surfaces:** `#F5F7FB` background canvas separates cleanly from `#FFFFFF` elevated cards and `#EFF1F5` subtle table headers.
- **Semantic Status:** Green (`#16A34A`) for Ready / Present, Amber (`#D97706`) for Not Ready / Pending / Warning, and Red (`#DC2626`) for Absent / Locked / Destructive actions.

```yaml
colors:
  primary: "#101C35"
  on-primary: "#FFFFFF"
  primary-container: "#EDF0FF"
  on-primary-container: "#101C35"
  secondary: "#315EF5"
  on-secondary: "#FFFFFF"
  secondary-container: "#EFEFFF"
  on-secondary-container: "#002584"
  background: "#F5F7FB"
  on-background: "#101C35"
  surface: "#FFFFFF"
  on-surface: "#101C35"
  surface-container-low: "#FBFCFF"
  surface-container: "#EFF1F5"
  surface-container-high: "#E0E3E6"
  on-surface-variant: "#45464D"
  outline: "#E0E3E6"
  outline-variant: "#EFF1F5"
  success: "#16A34A"
  on-success: "#272727"
  success-container: "#C5FFC8"
  on-success-container: "#003914"
  warning: "#D97706"
  on-warning: "#2A2A2A"
  warning-container: "#FFEDE3"
  on-warning-container: "#4D2600"
  error: "#DC2626"
  on-error: "#FFFFFF"
  error-container: "#FFEDEA"
  on-error-container: "#690005"
  navy-900: "#0F1B34"
  navy-800: "#25304A"
  navy-700: "#3B4662"
  navy-300: "#9FABCB"
```

## Typography

**Inter** is used across all display, headline, body, and label roles for its neutral geometric clarity, generous x-height, and crisp rendering in dense tables and KPI cards. **JetBrains Mono** is reserved for tabular IDs, session codes, and numeric readouts where fixed-width alignment aids scanning. All numeric metrics, percentages, dates, and table columns use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-sm:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The application uses a **Persistent Sidebar + Top Bar Shell** on desktop (`>=1024px`) with a `260px` fixed left navigation rail (`#101C35`) and a fluid main content area (`#F5F7FB`) bounded to a `1440px` max width. On tablet and mobile (`<1024px`), the sidebar collapses into a slide-over drawer triggered from the top bar, and multi-column KPI and chart grids stack cleanly into single-column or 2-column layouts.

A strict `4px` / `8px` spacing scale governs all internal card padding (`20px–24px`), section gaps (`24px`), and table cell padding (`12px 16px`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established primarily through **surface contrast** (`#FFFFFF` cards on `#F5F7FB` canvas) paired with crisp `1px` structural borders (`#E0E3E6`) and subtle ambient shadows (`0 1px 3px rgba(16, 28, 53, 0.06)`). Avoid heavy drop shadows, glassmorphism, or decorative gradients. Modals and confirmation dialogs use a higher elevation shadow over a `rgba(16, 28, 53, 0.45)` backdrop scrim.

## Shapes

Corners are moderately rounded to feel modern, approachable, and structured without looking overly playful.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 10px
  lg: 12px
  xl: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is minimal, crisp, and functional—never decorative. Button hovers, toggle switches, and row highlights transition color and opacity within `120ms`. Dialogs and mobile drawers enter with a `200ms` ease-out transition. Respect `prefers-reduced-motion` and never animate layout geometry.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Direct, practical, encouraging, and coach-friendly. Avoid corporate jargon or overly technical phrasing.
- **Capitalisation:** Sentence case for headings, form labels, and table headers; Title Case for navigation items and primary button actions (`Open New Session`, `Add Player`, `Close Session`).
- **Terminology:** Use `Player` (not athlete/student), `Session` (not class/workout), `Match` (not game/fixture), `Ready` / `Not Ready` (for trial eligibility), and `Locked` (for closed sessions).
- **Numbers & Dates:** Format dates as `DD MMM YYYY` (e.g., `04 Dec 2026`), percentages as whole integers (`75%`, `90%`), and eligibility thresholds explicitly (`>=75% attendance & >=2 matches`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Modal** → `@components/modal.html` — `modal-standard`, `modal-alert`, `modal-drawer`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
