export function formatPrice(value) {
  return value == null
    ? "—"
    : new Intl.NumberFormat("en-IN", {
        maximumFractionDigits: 2,
      }).format(value);
}

export function average(values) {
  const valid = values.filter((value) => value != null);
  return valid.length
    ? valid.reduce((sum, value) => sum + value, 0) / valid.length
    : null;
}

export function dailyTrend(records) {
  const groups = new Map();

  records.forEach((record) => {
    if (!groups.has(record.arrivalDate)) groups.set(record.arrivalDate, []);
    groups.get(record.arrivalDate).push(record.modalPrice);
  });

  return Array.from(groups, ([date, prices]) => ({
    label: date,
    value: average(prices),
  }))
    .filter((point) => point.value !== null)
    .sort((a, b) => a.label.localeCompare(b.label));
}

export function topCommodities(records, limit = 5) {
  const groups = new Map();

  records.forEach((record) => {
    if (!groups.has(record.commodity)) groups.set(record.commodity, []);
    groups.get(record.commodity).push(record.modalPrice);
  });

  return Array.from(groups, ([label, prices]) => ({
    label,
    count: prices.length,
    value: average(prices),
  }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, limit);
}