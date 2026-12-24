 import { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import Sidebar from "./components/Sidebar.jsx";
import styles from "./App.module.css";

const initialFilters = {
  state: "Maharashtra",
  period: "30d",
  commodity: "",
  search: "",
};

export default function App() {
  const [page, setPage] = useState("Overview");
  const [filters, setFilters] = useState(initialFilters);
  const [searchInput, setSearchInput] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setFilters((current) => ({ ...current, search: searchInput }));
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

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
          commodityOptions={[]}
          source={null}
          reportingDate={null}
          loading={false}
          onFilterChange={handleFilterChange}
          onSearchChange={setSearchInput}
          onRefresh={null}
        />

        <section className={styles.placeholder} aria-labelledby="page-title">
          <h2 id="page-title">{page}</h2>
          <p>Dashboard data and visualizations will be added in the next stages.</p>
        </section>
      </main>
    </div>
  );
}