import styles from "./Header.module.css";

export default function Header({
  filters,
  searchInput,
  commodityOptions,
  source,
  reportingDate,
  loading,
  onFilterChange,
  onSearchChange,
  onRefresh,
}) {
  return (
    <header className={styles.header}>
      <div className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>Market intelligence</p>
          <h1>Maharashtra · Mandi Prices (INR/quintal)</h1>
          <p className={styles.context} aria-live="polite">
            Source: {source || "not connected"} · Latest reporting date:{" "}
            {reportingDate || "not available"}
          </p>
        </div>

        <button
          className={styles.refresh}
          type="button"
          onClick={onRefresh}
          disabled={loading || !onRefresh}
        >
          {loading ? "Refreshing…" : "Refresh"}
        </button>
      </div>

      <div className={styles.filters} aria-label="Dashboard filters">
        <label>
          Period
          <select
            value={filters.period}
            onChange={(event) => onFilterChange("period", event.target.value)}
          >
            <option value="7d">Last 7 calendar days</option>
            <option value="30d">Last 30 calendar days</option>
            <option value="90d">Last 90 calendar days</option>
            <option value="all">All available dates</option>
          </select>
        </label>

        <label>
          Commodity
          <select
            value={filters.commodity}
            onChange={(event) => onFilterChange("commodity", event.target.value)}
          >
            <option value="">All commodities</option>
            {commodityOptions.map((option) => (
              <option key={option.name} value={option.name}>
                {option.name} ({option.count})
              </option>
            ))}
          </select>
        </label>

        <label>
          Search markets or commodities
          <input
            type="search"
            value={searchInput}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search records"
          />
        </label>
      </div>
    </header>
  );
} 