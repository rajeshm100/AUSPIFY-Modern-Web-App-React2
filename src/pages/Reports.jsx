import Card from "../components/Card.jsx";
import DataTable from "../components/DataTable.jsx";
import { formatPrice } from "../utils/format.js";

const columns = [
  { key: "arrivalDate", label: "Reporting date" },
  { key: "district", label: "District" },
  { key: "market", label: "Market" },
  { key: "commodity", label: "Commodity" },
  { key: "variety", label: "Variety" },
  { key: "grade", label: "Grade" },
  {
    key: "minPrice",
    label: "Min (INR/quintal)",
    render: (row) => formatPrice(row.minPrice),
  },
  {
    key: "maxPrice",
    label: "Max (INR/quintal)",
    render: (row) => formatPrice(row.maxPrice),
  },
  {
    key: "modalPrice",
    label: "Modal (INR/quintal)",
    render: (row) => formatPrice(row.modalPrice),
  },
];

export default function Reports({ records }) {
  const sorted = [...records].sort(
    (a, b) => b.arrivalDate.localeCompare(a.arrivalDate),
  );

  return (
    <Card>
      <DataTable
        label="Matching mandi price reports"
        columns={columns}
        rows={sorted}
      />
    </Card>
  );
}