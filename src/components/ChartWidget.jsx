import Card from "./Card.jsx";
import DataTable from "./DataTable.jsx";
import { formatPrice } from "../utils/format.js";
import styles from "./ChartWidget.module.css";

const columns = [
  { key: "label", label: "Date or commodity" },
  {
    key: "value",
    label: "Average modal price (INR/quintal)",
    render: (row) => formatPrice(row.value),
  },
];

export default function ChartWidget({ title, description, data, type }) {
  const valid = data.filter((item) => item.value !== null);
  const maximum = Math.max(1, ...valid.map((item) => item.value));
  const width = 600;
  const height = 220;
  const padding = 24;

  function x(index) {
    return valid.length === 1
      ? width / 2
      : padding + (index * (width - padding * 2)) / (valid.length - 1);
  }

  function y(value) {
    return height - padding - (value / maximum) * (height - padding * 2);
  }

  return (
    <Card title={title}>
      <p className={styles.description}>{description}</p>

      {valid.length === 0 ? (
        <p>No valid modal prices are available for this chart.</p>
      ) : (
        <svg
          className={styles.chart}
          viewBox={`0 0 ${width} ${height}`}
          aria-hidden="true"
          focusable="false"
        >
          <line
            x1={padding}
            y1={height - padding}
            x2={width - padding}
            y2={height - padding}
            className={styles.axis}
          />

          {type === "trend" ? (
            <>
              <polyline
                points={valid.map((item, index) => `${x(index)},${y(item.value)}`).join(" ")}
                className={styles.line}
              />
              {valid.map((item, index) => (
                <circle
                  key={item.label}
                  cx={x(index)}
                  cy={y(item.value)}
                  r="4"
                  className={styles.point}
                />
              ))}
            </>
          ) : (
            valid.map((item, index) => {
              const slot = (width - padding * 2) / valid.length;
              const barHeight = height - padding - y(item.value);
              return (
                <rect
                  key={item.label}
                  x={padding + index * slot + slot * 0.2}
                  y={y(item.value)}
                  width={slot * 0.6}
                  height={barHeight}
                  className={styles.bar}
                />
              );
            })
          )}
        </svg>
      )}

      <DataTable
        label={`${title} values`}
        columns={columns}
        rows={data.map((item) => ({ ...item, id: item.label }))}
      />
    </Card>
  );
}