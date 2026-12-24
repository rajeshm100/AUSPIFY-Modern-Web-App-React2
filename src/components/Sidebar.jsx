import styles from "./Sidebar.module.css";

const pages = ["Overview", "Analytics", "Reports"];

export default function Sidebar({ page, onNavigate }) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandMark} aria-hidden="true">M</span>
        <div>
          <strong>Mandi Dashboard</strong>
          <span className={styles.subtitle}>Maharashtra</span>
        </div>
      </div>

      <nav aria-label="Dashboard pages">
        <ul className={styles.list}>
          {pages.map((name) => (
            <li key={name}>
              <button
                type="button"
                className={page === name ? styles.active : styles.link}
                aria-current={page === name ? "page" : undefined}
                onClick={() => onNavigate(name)}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}