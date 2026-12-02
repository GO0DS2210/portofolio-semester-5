---
name: KP Launchpad & StokCerdas Banyumas
description: Mineral Drafting Paper and Technical Cobalt design system for Bagus Adri Nur Faizin's KP portfolio, operational analytics app, CV, and KP Command Center.
colors:
  cobalt-primary: "#0d47a1"
  cobalt-hover: "#08306b"
  cobalt-tint: "#eef4fc"
  mineral-canvas: "#f3f5f7"
  paper-surface: "#ffffff"
  slate-subtle: "#e9eef3"
  carbon-ink: "#101820"
  slate-ink: "#3e4c59"
  muted-ink: "#52606d"
  hairline-border: "#d6dce3"
  strong-border: "#9fb0c0"
  status-critical: "#b42318"
  status-warning: "#92400e"
  status-safe: "#065f46"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.85rem, 3.6vw, 2.75rem)"
    fontWeight: 700
    lineHeight: 1.14
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.3rem, 2.1vw, 1.65rem)"
    fontWeight: 700
    lineHeight: 1.14
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 700
    lineHeight: 1.14
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.96875rem"
    fontWeight: 400
    lineHeight: 1.62
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.8rem"
    fontWeight: 500
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  xxl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.cobalt-primary}"
    textColor: "{colors.paper-surface}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.cobalt-hover}"
  button-secondary:
    backgroundColor: "{colors.paper-surface}"
    textColor: "{colors.carbon-ink}"
    rounded: "{rounded.sm}"
    padding: "10px 16px"
  sheet:
    backgroundColor: "{colors.paper-surface}"
    rounded: "{rounded.md}"
---

# Design System: KP Launchpad & StokCerdas Banyumas

## Overview

**Creative North Star: "The Engineering Lab Ledger"**

This system balances editorial technical clarity for external reviewers evaluating a Kerja Praktik (KP) portfolio with disciplined, high-signal operational surfaces for inventory forecasting, fuzzy logic inspection, and KP application tracking. Surfaces rely on crisp mineral drafting paper, architectural hairline rules, and high-contrast carbon ink rather than decorative gradients or SaaS card grids.

**Key Characteristics:**
- Cool mineral canvas paired with crisp white sheets and hairline dividers
- Single authoritative cobalt accent reserved strictly for primary actions and active telemetry
- Three distinct typographic voices separating geometric headings, humanist body copy, and monospace technical notation
- Responsive tabular layouts, accessible focus states, and clean single-page A4 print rendering

## Colors

A 60-30-10 neutral-first engineering palette where color carries semantic meaning rather than decoration.

### Primary
- **Technical Cobalt** (`#0d47a1`): Primary call-to-action buttons, active navigation indicators, SVG forecast projection stroke, and keyboard focus outlines. Hover deepens to **Deep Cobalt** (`#08306b`), paired with **Cobalt Tint** (`#eef4fc`) for selected table rows and active subtabs.

### Neutral
- **Mineral Canvas** (`#f3f5f7`): Global page background providing a calm, glare-free drafting backdrop.
- **Paper Surface** (`#ffffff`): Elevated work sheets, topbar, data tables, and printable A4 CV sheet.
- **Slate Subtle** (`#e9eef3`): Notice strips, table header bands, and secondary control hover fills.
- **Carbon Ink** (`#101820`): Primary display headings, primary copy, and actual historical chart line.
- **Slate Ink** (`#3e4c59`): Body paragraphs and secondary labels maintaining strong WCAG AA contrast.
- **Muted Ink** (`#52606d`): Table column headers and supporting metadata.
- **Hairline Border** (`#d6dce3`) & **Strong Border** (`#9fb0c0`): 1px structural borders and interactive field strokes.

### Named Rules
**The Semantic-Only Color Rule.** Status hues (critical `#b42318`, warning `#92400e`, safe `#065f46`) appear exclusively on real fuzzy urgency tiers, live QA test results, and application CRM badges—never as category card decorations.

## Typography

**Display Font:** `Archivo` (with `system-ui, sans-serif` fallback)
**Body Font:** `Hanken Grotesk` (with `system-ui, sans-serif` fallback)
**Label/Mono Font:** `JetBrains Mono` (with `ui-monospace, monospace` fallback)

**Character:** Geometric `Archivo` headings create crisp engineering authority, `Hanken Grotesk` keeps dense Indonesian operational prose comfortable, and `JetBrains Mono` isolates SQL DDL, SKUs, and `tabular-nums` data.

### Hierarchy
- **Display** (700, `clamp(1.85rem, 3.6vw, 2.75rem)`, 1.14): Primary page headings with `-0.03em` tracking and `text-wrap: balance`.
- **Headline** (700, `clamp(1.3rem, 2.1vw, 1.65rem)`, 1.14): Major section headings.
- **Title** (700, `1.0625rem`, 1.14): Operational panel and drawer titles.
- **Body** (400, `0.96875rem`, 1.62): Prose constrained to `max-width: 68ch`.
- **Label** (500, `0.8rem`, monospace): SKUs, SQL, API paths, and tabular metrics (`font-variant-numeric: tabular-nums`).

## Layout

Centered container (`max-width: 1240px`) anchored by a sticky `58px` topbar. Asymmetric grids (`1.35fr 1fr` on the portfolio hero, `1.45fr 1fr` on operational workspaces) break repetitive symmetry, collapsing cleanly to single-column below `980px` and `600px` with zero horizontal overflow.

## Elevation & Depth

Surfaces are flat-by-default (`1px solid #d6dce3`), using subtle ambient elevation (`0 1px 2px rgba(16, 24, 32, 0.05)`) on primary sheets and lifted shadow (`0 8px 24px rgba(16, 24, 32, 0.08)`) reserved exclusively for modals and the printable A4 CV preview sheet.

### Named Rules
**The Flat-List Discipline Rule.** Lists inside an existing sheet separate items with horizontal hairline dividers (`.hairline-list` / `.hairline-row`) rather than nesting bordered boxes inside cards.

## Shapes

Restrained technical geometry: `4px` radius on buttons, inputs, status pills, and code blocks; `6px` on primary sheets and dialogs; `0px` corner radius on table rows and hairline ledger rows.

## Components

### Buttons
- **Shape:** Subtle technical corner (`4px` radius), minimum height `40px` (`34px` for `.btn-sm`).
- **Primary:** Technical Cobalt background (`#0d47a1`) with white text (`10px 16px` padding).
- **Hover / Focus:** Transitions smoothly to `#08306b` with a `2px solid #0d47a1` focus-visible ring offset by `2px`.
- **Secondary / Ghost:** Crisp white or transparent ground with `#9fb0c0` or `#d6dce3` border.

### Cards / Containers
- **Corner Style:** Crisp sheet (`6px` radius).
- **Background:** `#ffffff` over `#f3f5f7` mineral ground.
- **Border:** `1px solid #d6dce3`.
- **Internal Padding:** `24px` desktop, `16px` mobile.

### Inputs / Fields
- **Style:** `#ffffff` field with `1px solid #9fb0c0` border and `4px` radius (`40px` height).
- **Focus:** Border shifts to `#0d47a1` with subtle `0 0 0 2px rgba(13, 71, 161, 0.14)` halo.

### Navigation
- Sticky white topbar with active `2px` bottom cobalt underline on the current route tab and horizontal scroll safety on narrow viewports.

## Do's and Don'ts

### Do:
- **Do** constrain readable prose and CV lines to `<= 68ch` for rapid scannability.
- **Do** apply `tabular-nums` on every stock count, forecast projection, date, and latency readout.
- **Do** mark synthetic demonstration datasets and editable placeholder contacts transparently.

### Don't:
- **Don't** nest bordered cards inside `.sheet` containers; use `.hairline-list` dividers instead.
- **Don't** add decorative purple/neon gradients, floating corner orbs, or single-word headline color highlights.
- **Don't** skip heading hierarchy levels (`h1` must lead into `h2`, then `h3`).
