 import { useEffect, useState } from "react";
import Card from "./components/Card.jsx";
import DashboardState from "./components/DashboardState.jsx";
import DataTable from "./components/DataTable.jsx";
import Header from "./components/Header.jsx";
import Sidebar from "./components/Sidebar.jsx";
import StatTile from "./components/StatTile.jsx";
import useDashboardData from "./hooks/useDashboardData.js";
import styles from "./App.module.css";

const initialFilters = {
  state: "Maharashtra",
  period: "30d",
  commodity: "",
  search: "",
};

const columns = [
  { key: "arrivalDate", label: "Reporting date" },
  { key: "district", label: "District" },
  { key: "market", label: "Market" },
  { key: "commodity", label: "Commodity" },
  {
    key: "modalPrice",
    label: "Modal price (INR/quintal)",
    render: (row) => row.modalPrice === null
      ? "—"
      : row.modalPrice.toLocaleString("en-IN"),
  },
];

export default function App() {
  const [page, setPage] = useState("Overview");
  const [filters, setFilters] = useState(initialFilters);
  const [searchInput, setSearchInput] = useState("");
  const { records, meta, loading, error, refresh } = useDashboardData(filters);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((current) => ({ ...current, search: searchInput }));
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (loading || error || !filters.commodity) return;

    const available = meta.commodityOptions.some(
      (option) => option.name === filters.commodity,
    );

    if (!available) {
      setFilters((current) => ({ ...current, commodity: "" }));
    }
  }, [loading, error, filters.commodity, meta.commodityOptions]);

  function handleFilterChange(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
  }

  return (
    <div className={styles.layout}>
      <Sidebar page={page} onNavigate={setPage} />

      <main className={styles.main}>
        <Header
          filters={filters}
          searchInput={searchInput}
          commodityOptions={meta.commodityOptions}
          source={meta.source}
          reportingDate={meta.latestDate}
          loading={loading}
          onFilterChange={handleFilterChange}
          onSearchChange={setSearchInput}
          onRefresh={refresh}
        />

        <div className={styles.content}>
          <h2>{page}</h2>

          {meta.source === "fallback" && (
            <DashboardState
              type="info"
              message={`Demo fallback data is displayed, not current market quotes. ${meta.fallbackReason}`}
            />
          )}

          {!meta.complete && (
            <DashboardState
              type="info"
              message="The live result may be incomplete because the loading limit was reached."
            />
          )}

          {loading ? (
            <DashboardState type="loading" message="Loading mandi data…" />
          ) : error ? (
            <DashboardState type="error" message={error} />
          ) : records.length === 0 ? (
            <DashboardState type="empty" message="No records match these filters." />
          ) : (
            <>
              <StatTile
                label="Matching records"
                value={records.length.toLocaleString("en-IN")}
                detail="Across the loaded dataset"
              />

              <Card>
                <DataTable
                  label={`${page} mandi price records`}
                  columns={columns}
                  rows={records.slice(0, 20)}
                />
                {records.length > 20 && <p>Showing the first 20 records.</p>}
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  );
}