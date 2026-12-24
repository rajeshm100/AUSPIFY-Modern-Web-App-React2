import { useCallback, useEffect, useMemo, useState } from "react";
import { loadMandiData } from "../data/mandiService.js";

function inPeriod(record, latestDate, period) {
  if (period === "all" || !latestDate) return true;

  const days = { "7d": 7, "30d": 30, "90d": 90 }[period] || 30;
  const latest = Date.parse(`${latestDate}T00:00:00Z`);
  const current = Date.parse(`${record.arrivalDate}T00:00:00Z`);
  const first = latest - (days - 1) * 24 * 60 * 60 * 1000;

  return current >= first && current <= latest;
}

function matchesSearch(record, search) {
  const query = search.trim().toLowerCase();
  if (!query) return true;

  return [
    record.commodity,
    record.market,
    record.district,
    record.variety,
    record.grade,
  ].some((value) => value.toLowerCase().includes(query));
}

export default function useDashboardData(filters) {
  const { state, period, commodity, search } = filters;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [requestVersion, setRequestVersion] = useState(0);

  const refresh = useCallback(() => {
    setLoading(true);
    setRequestVersion((version) => version + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    loadMandiData(state, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setData(null);
          setError(requestError.message || "Unable to load mandi data.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [state, requestVersion]);

  return useMemo(() => {
    const all = data?.records || [];
    const latestDate = all.reduce(
      (latest, record) => record.arrivalDate > latest ? record.arrivalDate : latest,
      "",
    );

    const slice = all.filter(
      (record) => inPeriod(record, latestDate, period) && matchesSearch(record, search),
    );

    const counts = new Map();
    slice.forEach((record) => {
      counts.set(record.commodity, (counts.get(record.commodity) || 0) + 1);
    });

    const commodityOptions = Array.from(counts, ([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

    return {
      records: commodity
        ? slice.filter((record) => record.commodity === commodity)
        : slice,
      meta: {
        source: data?.meta.source || null,
        latestDate: latestDate || null,
        commodityOptions,
        excluded: data?.meta.excluded || 0,
        complete: data?.meta.complete ?? true,
        fallbackReason: data?.meta.fallbackReason || null,
      },
      loading,
      error,
      refresh,
    };
  }, [data, period, commodity, search, loading, error, refresh]);
}