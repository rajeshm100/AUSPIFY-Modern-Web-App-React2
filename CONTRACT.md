 # Maharashtra Mandi Prices Dashboard — Contracts

## Source and configuration

- Primary resource:
  https://www.data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi
- Resource ID: `9ef84268-d588-465a-a308-a864a43d0070`.
- The service requests Maharashtra records from the OGD API and normalizes
  the response before components consume it.
- API endpoint details, authentication requirements, and available fields
  must be checked against the provider's current documentation during
  implementation.
- Do not commit credentials. Vite client-side environment variables are
  visible to users and must not be treated as secrets.
- If a key must remain private, use a separately hosted server-side proxy.
  The dashboard must still work from the checked-in fallback without one.

## Normalized record

Every record returned to the UI has this shape:

```js
{
  id: "string",
  state: "Maharashtra",
  district: "string",
  market: "string",
  commodity: "string",
  variety: "string",
  grade: "string",
  arrivalDate: "YYYY-MM-DD",
  minPrice: 0,
  maxPrice: 0,
  modalPrice: 0
}
Prices are numbers in INR per quintal, or null when missing or invalid. 0 is a valid number, not a missing-value marker.
arrivalDate is the reported arrival/as-of date, not the fetch date. Convert valid upstream dates to YYYY-MM-DD without timezone shifting.
Records with invalid dates or missing commodity names are excluded and counted in metadata. Missing optional text fields become empty strings.
IDs are deterministic for the same source record. Duplicate records are retained with distinct deterministic IDs when necessary.
Aggregations ignore null prices; they never convert missing prices to zero.
The fallback fixture uses the same normalized schema and is labeled demo data. It must not imply its dates or prices are current market quotes.
Filters
Shared filter state lives in App.jsx:

{
  state: "Maharashtra",
  period: "30d",
  commodity: "",
  search: ""
}
state is fixed to Maharashtra in this version.
period is "7d", "30d", "90d", or "all".
A period includes its stated number of calendar dates, ending on the latest valid arrivalDate in the loaded Maharashtra dataset. This makes old fallback fixtures useful without pretending they are current.
commodity: "" means all commodities.
Search matches commodity, market, district, variety, and grade, case-insensitively, using a trimmed substring.
App.jsx keeps the immediate search input separate from the active search filter and updates the latter after 300 ms.
All three pages receive the same active filters and filtered records.
Commodity options and reset
Build options from records matching state, period, and debounced search, before applying the commodity filter.
Rank options by matching record count, descending; break ties alphabetically by commodity name.
Show all ranked options in the Header. Charts may show a labeled top N.
If the selected commodity is absent from this active slice, reset it to "". Do not reset while data is loading; this avoids clearing a valid selection during refresh.
An empty active slice produces no commodity options and an empty state.
Data service
src/data/mandiService.js owns upstream access and normalization.

Accept an AbortSignal and pass it to fetch.
Request Maharashtra data using the provider's supported filtering and pagination parameters.
Define and document a practical record/page limit during implementation. If the limit prevents a complete result, expose that fact in metadata and show it in the UI; analytics describe only the loaded records.
On a network, CORS, authentication, rate-limit, response, or normalization failure, load the checked-in fallback fixture.
An abort is not a failure: do not switch to fallback or display an error merely because a request was aborted.
If both sources fail, return an actionable error state.
Hook
useDashboardData(filters) destructures the primitive dependencies state, period, commodity, and search.

const { records, meta, loading, error, refresh } =
  useDashboardData(filters);
records: records matching all active filters.
meta: source ("live", "fallback", or null), latest loaded reporting date, commodity options, excluded-record count, completeness information, and an optional fallback reason.
loading: true during initial load and refresh.
error: null when data is available; an actionable message when neither source can supply data.
refresh(): starts a new load; the Header disables refresh while loading.
Abort obsolete requests on dependency changes or unmount. An older response must not overwrite a newer one.
Apply filter calculations consistently to live and fallback data.
Component contracts
Sidebar: current page and navigation callback; pages are Overview, Analytics, and Reports.
Header: displays Maharashtra · Mandi Prices (INR/quintal), ranked commodity options, period and search controls, source/reporting context, and refresh/loading state.
Card: reusable titled content container.
StatTile: label, formatted value, and optional supporting text.
DataTable: accepts label, columns, and rows. Use label for both the table's aria-label and its visible <caption>.
DashboardState: presents loading, empty, and error messages as appropriate.
ChartWidget: accepts a title, chart content, and accessible summary.
Overview, Analytics, and Reports: consume shared filtered data rather than maintaining independent filter state.
Analytics
Trend: group filtered records by arrivalDate, sort ascending, and plot the arithmetic mean of available modal prices for each date.
Comparison: rank commodities by matching record count and show the top N; compare their arithmetic mean modal prices. State N and the ranking rule.
Averages are record-weighted, not arrival-volume-weighted. They describe the loaded records, not an official market-wide index.
Show dates and INR/quintal units with the visualizations. Provide a text summary or equivalent table for each chart.
Show a clear empty state when there is insufficient valid data.
Design tokens and accessibility
Define CSS custom properties in src/styles/tokens.css for:

Color: background, surface, text, muted text, border, accent, and status.
Spacing: a small consistent scale used by layouts and components.
Typography: font family, sizes, line heights, and weights.
Shape: border radius, shadow, and focus-ring styles.
Layout: sidebar width and content maximum width.
Global styles provide a box-sizing reset, readable defaults, and visible keyboard focus. Use semantic landmarks, labeled form controls, responsive layouts, and sufficient color contrast. Do not rely on color alone to communicate status.