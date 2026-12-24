 # Maharashtra Mandi Prices Dashboard — Plan

## Goal

Build a responsive dashboard for exploring reported Maharashtra mandi prices.
Display prices in INR per quintal and clearly identify the data source and
reporting dates.

## Data sources

- Primary: data.gov.in AGMARKNET daily mandi price resource
  `9ef84268-d588-465a-a308-a864a43d0070`.
- Default scope: `state=Maharashtra`.
- Fallback: `src/data/maharashtraMandiFallback.json`, a checked-in demo
  fixture used when live data cannot be loaded.
- Never present fallback records as live data.

## Stage 0 — Planning and contracts

- Agree on the normalized record, filters, component props, and design tokens.
- Define data-source, date, ranking, and fallback behavior.
- Pause for confirmation before implementation.

## Stage 1 — Scaffold and layout shell

- Set up Vite, React, CSS Modules, design tokens, and global styles.
- Build the responsive Sidebar and Header.
- Add page navigation, shared filter state, and 300 ms search debouncing.
- Pause for confirmation.

## Stage 2 — Reusable UI and dynamic data layer

- Build Card, StatTile, DataTable, and DashboardState.
- Implement normalization, live loading, fallback loading, and abort handling.
- Add the useDashboardData hook and deterministic Maharashtra fixture.
- Pause for confirmation.

## Stage 3 — Charts and analytics widgets

- Build a reusable ChartWidget with accessible text alternatives.
- Implement a daily trend and commodity comparison.
- Wire Overview, Analytics, and Reports to the same active filters.
- Pause for confirmation.

## Stage 4 — Polish, verification, and deployment prep

- Run a production build and accessibility checks.
- Test shared filters, unavailable-selection reset, refresh loading,
  300 ms search debounce, top-N ranking, and date-trend aggregation.
- Document setup, attribution, limitations, and deployment to Vercel,
  Netlify, and GitHub Pages.
- Document that browser-exposed environment variables are not secrets.
- Report actual test and build results; do not claim unrun checks passed.

## Definition of done

- Navigation and filters work across all three views.
- Live and fallback states are distinguishable.
- Dates, units, loading, empty, and error states are visible and understandable.
- Charts and tables are usable with a keyboard and have accessible labels.
- The production build and documented tests pass.