import Card from "../components/Card.jsx";
import ChartWidget from "../components/ChartWidget.jsx";
import StatTile from "../components/StatTile.jsx";
import { average, dailyTrend, formatPrice } from "../utils/format.js";
import styles from "./pages.module.css";

export default function Overview({ records }) {
  const markets = new Set(records.map((record) => `${record.district}:${record.market}`));
  const modalAverage = average(records.map ( (record) => record.modalPrice));

  return (
    <div className={styles.stack}>
      <div className={styles.stats}>
        <StatTile label="Matching records" value={records.length.toLocaleString("en-IN")} />
        <StatTile label="District and market pairs" value={markets.size.toLocaleString("en-IN")} />
        <StatTile
          label="Average modal price"
          value={formatPrice(modalAverage)}
          detail="INR/quintal; record-weighted"
        />
      </div>

      <ChartWidget
        title="Daily modal-price trend"
        description="Average reported modal price per date, in INR/quintal. The table lists exact values."
        data={dailyTrend(records)}
        type="trend"
      />

      <Card title="About this view">
        <p>
          Averages describe the loaded records and are not weighted by arrival
          volume. The latest reporting date shown above is not the fetch date.
        </p>
      </Card>
    </div>
  );
}