import ChartWidget from "../components/ChartWidget.jsx";
import { dailyTrend, topCommodities } from "../utils/format.js";
import styles from "./pages.module.css";

export default function Analytics({ records }) {
  return (
    <div className={styles.stack}>
      <ChartWidget
        title="Daily modal-price trend"
        description="Average modal price by reporting date, in INR/quintal. Points are equally spaced by report date, not elapsed time; exact dates and values appear in the table."
        data={dailyTrend(records)}
        type="trend"
      />

      <ChartWidget
        title="Top 5 commodities by record count"
        description="The five commodities with the most matching records, ranked by count and compared by average modal price in INR/quintal. Ties are alphabetical."
        data={topCommodities(records, 5)}
        type="comparison"
      />
    </div>
  );
}
