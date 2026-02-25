# Specification

## Summary
**Goal:** Enhance the Campus Flow AI backend with a realistic simulation engine and wire the frontend to consume live backend data instead of frontend-only fallbacks.

**Planned changes:**
- Expand the Motoko backend actor with a time-of-day-aware incremental tick simulation engine in `simulateTick()` that updates per-zone people counts, computes risk scores (0–100), derives density levels (LOW/MEDIUM/HIGH), generates active alerts when risk exceeds 70, and updates a 10×10 heatmap grid with interpolated intensity values
- Store per-zone capacity values (Gate A: 200, Gate B: 150, Shuttle Stop: 100, Event Hall: 500) and use them for risk score calculation; expose `getZoneCapacities()` query
- Implement prediction generation on each tick projecting zone counts 10 and 15 minutes forward based on the last 5 ticks' rate of change, storing up to 20 predictions per zone; expose `getPredictions()`
- Add a per-zone ring buffer storing the last 25 people-count snapshots updated every tick; expose `getZoneHistory(zoneId)` query
- Add `getSystemStats()` query returning total people count, weighted overall risk score, active alert count, current scenario phase (MORNING_SURGE / MIDDAY_PEAK / EVENING_DISPERSAL / NIGHT_LOW), and tick counter
- All backend state stored in stable variables
- Update `useQueries.ts` with `useZoneHistory(zoneId)` and `useSystemStats()` hooks polling on the existing 2-second interval
- Update `DashboardPage.tsx` to use backend system stats for top-level KPIs, pass backend history to ZoneCard sparklines, and use backend predictions in PredictiveInsightsPanel with no frontend-only simulation fallback for these data points

**User-visible outcome:** The dashboard displays realistic, time-of-day-driven crowd data with live zone histories, predictive insights, and system-wide KPIs all sourced from the backend simulation engine rather than frontend-generated values.
