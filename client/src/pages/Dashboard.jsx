import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../lib/api.js";
import StatusBadge from "../components/StatusBadge.jsx";

const LIMIT = 10;
const FILTERS = ["", "draft", "filed", "escalated", "resolved"];

const formatAmount = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const [cases, setCases] = useState([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const params = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
    if (status) params.set("status", status);

    api
      .get(`/cases?${params}`)
      .then((data) => {
        if (cancelled) return;
        setCases(data.cases);
        setTotal(data.total);
        setError("");
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [status, page]);

  const changeStatus = (next) => {
    if (next === status) return;
    setStatus(next);
    setPage(1);
    setLoading(true);
  };

  const changePage = (next) => {
    setPage(next);
    setLoading(true);
  };

  const pages = Math.max(Math.ceil(total / LIMIT), 1);
  const locale = `${i18n.resolvedLanguage}-IN`;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">{t("dashboard.title")}</h1>
        <Link
          to="/cases/new"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          {t("dashboard.newCase")}
        </Link>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f || "all"}
            onClick={() => changeStatus(f)}
            className={`rounded-full px-3 py-1 text-sm ${
              status === f
                ? "bg-indigo-600 text-white"
                : "bg-white text-slate-700 ring-1 ring-slate-300 hover:bg-slate-100"
            }`}
          >
            {f ? t(`status.${f}`) : t("dashboard.all")}
          </button>
        ))}
      </div>

      {loading && <p className="text-slate-500">{t("loading")}</p>}

      {!loading && error && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}

      {!loading && !error && cases.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-medium">{t("dashboard.empty")}</p>
          <p className="mt-1 text-sm text-slate-500">{t("dashboard.emptyHint")}</p>
        </div>
      )}

      {!loading && !error && cases.length > 0 && (
        <ul className="space-y-3">
          {cases.map((c) => (
            <li key={c._id}>
              <Link
                to={`/cases/${c._id}`}
                className="block rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200 hover:ring-indigo-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-medium">{c.title}</h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {c.oppositeParty} · {t(`categories.${c.category}`)}
                      {c.amount > 0 && ` · ${formatAmount(c.amount)}`}
                    </p>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {new Date(c.createdAt).toLocaleDateString(locale)}
                  {c.suggestedAuthority && ` · ${t("dashboard.suggested")}: ${c.suggestedAuthority.name}`}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {total > LIMIT && (
        <div className="mt-6 flex items-center justify-center gap-4 text-sm">
          <button
            onClick={() => changePage(page - 1)}
            disabled={page <= 1}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-50"
          >
            {t("dashboard.previous")}
          </button>
          <span className="text-slate-600">{t("dashboard.pageOf", { page, pages })}</span>
          <button
            onClick={() => changePage(page + 1)}
            disabled={page >= pages}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 disabled:opacity-50"
          >
            {t("dashboard.next")}
          </button>
        </div>
      )}
    </div>
  );
}