import styles from "./DashboardState.module.css";

export default function DashboardState({ type, message }) {
  return (
    <div
      className={type === "error" ? styles.error : styles.state}
      role={type === "error" ? "alert" : "status"}
    >
      {message}
    </div>
  );
}