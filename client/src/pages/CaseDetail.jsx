import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../lib/api.js";
import { CASE_STATUSES, USER_EVENT_TYPES } from "../lib/constants.js";
import { formatAmount, formatDate, formatDateTime } from "../lib/format.js";
import StatusBadge from "../components/StatusBadge.jsx";
import { SelectField, TextAreaField } from "../components/FormControls.jsx";

const isHttpUrl = (url) => /^https?:\/\//i.test(url ?? "");

export default function CaseDetail() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const [data, setData] = useState(null); // { case, route }
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [actionError, setActionError] = useState("");
  const [eventForm, setEventForm] = useState({ type: "note", note: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    Promise.all([api.get(`/cases/${id}`), api.get(`/cases/${id}/route`)])
      .then(([c, r]) => {
        if (!cancelled) setData({ case: c.case, route: r.route });
      })
      .catch((err) => {
        if (!cancelled) setLoadError({ status: err.status, message: err.message });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const changeStatus = async (e) => {
    setActionError("");
    try {
      const res = await api.patch(`/cases/${id}`, { status: e.target.value });
      setData((d) => ({ ...d, case: res.case }));
    } catch (err) {
      setActionError(err.message);
    }
  };

  const addEvent = async (e) => {
    e.preventDefault();
    setActionError("");
    setSaving(true);
    try {
      const res = await api.post(`/cases/${id}/events`, eventForm);
      setData((d) => ({ ...d, case: { ...d.case, timeline: res.timeline } }));
      setEventForm((f) => ({ ...f, note: "" }));
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const removeCase = async () => {
    if (!window.confirm(t("detail.confirmDelete"))) return;
    setActionError("");
    try {
      await api.delete(`/cases/${id}`);
      navigate("/");
    } catch (err) {
      setActionError(err.message);
    }
  };

  if (loading) return <p className="text-slate-500">{t("loading")}</p>;

  if (loadError) {
    const notFound = loadError.status === 404 || loadError.status === 400;
    return (
      <div className="text-center">
        <p className="text-slate-700">{notFound ? t("detail.notFound") : loadError.message}</p>
        <Link to="/" className="mt-4 inline-block text-indigo-700 hover:underline">
          {t("detail.back")}
        </Link>
      </div>
    );
  }

  const { case: c, route } = data;
  const locale = `${i18n.resolvedLanguage}-IN`;
  const timeline = [...c.timeline].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="space-y-8">
      <div>
        <Link to="/" className="text-sm text-indigo-700 hover:underline">
          {t("detail.back")}
        </Link>
        <div className="mt-2 flex items-start justify-between gap-3">
          <h1 className="text-2xl font-semibold">{c.title}</h1>
          <StatusBadge status={c.status} />
        </div>
      </div>

      {actionError && (
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{actionError}</p>
      )}

      <section className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-4 font-semibold">{t("detail.details")}</h2>
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">{t("detail.category")}</dt>
            <dd className="font-medium">{t(`categories.${c.category}`)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t("detail.oppositeParty")}</dt>
            <dd className="font-medium">{c.oppositeParty}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t("detail.amount")}</dt>
            <dd className="font-medium">{formatAmount(c.amount)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">{t("detail.incidentDate")}</dt>
            <dd className="font-medium">
              {formatDate(c.incidentDate, locale, { dateStyle: "medium", timeZone: "UTC" })}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">{t("detail.created")}</dt>
            <dd className="font-medium">{formatDate(c.createdAt, locale, { dateStyle: "medium" })}</dd>
          </div>
          <div>
            <SelectField
              id="status"
              label={t("detail.status")}
              value={c.status}
              onChange={changeStatus}
            >
              {CASE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {t(`status.${s}`)}
                </option>
              ))}
            </SelectField>
          </div>
        </dl>

        <h3 className="mt-6 mb-1 text-sm text-slate-500">{t("detail.description")}</h3>
        <p className="text-sm whitespace-pre-wrap">{c.description}</p>
      </section>

      <section>
        <h2 className="font-semibold">{t("detail.route")}</h2>
        <p className="mt-1 mb-4 text-sm text-slate-600">{t("detail.routeHint")}</p>

        {route.length === 0 ? (
          <p className="text-sm text-slate-500">{t("detail.noRoute")}</p>
        ) : (
          <ol className="space-y-3">
            {route.map((a) => (
              <li key={a._id} className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
                <p className="text-xs font-medium tracking-wide text-indigo-700 uppercase">
                  {t("detail.step", { step: a.step })}
                </p>
                <h3 className="font-medium">{a.name}</h3>
                {a.instructions && <p className="mt-1 text-sm text-slate-600">{a.instructions}</p>}
                <div className="mt-2 flex flex-wrap gap-4 text-sm">
                  {isHttpUrl(a.portalUrl) && (
                    <a
                      href={a.portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-700 hover:underline"
                    >
                      {t("detail.openPortal")} ↗
                    </a>
                  )}
                  {a.phone && (
                    <a href={`tel:${a.phone}`} className="text-indigo-700 hover:underline">
                      {t("detail.call", { phone: a.phone })}
                    </a>
                  )}
                </div>
                <div className="mt-3">
                  <Link
                    to={`/cases/${c._id}/draft?authority=${a._id}`}
                    className="inline-block rounded-md border border-indigo-300 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-50"
                  >
                    {t("draft.open")}
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section>
        <h2 className="mb-4 font-semibold">{t("detail.timeline")}</h2>

        <form
          onSubmit={addEvent}
          className="mb-6 space-y-3 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200"
        >
          <p className="text-sm font-medium">{t("detail.addUpdate")}</p>
          <SelectField
            id="eventType"
            label={t("detail.eventType")}
            value={eventForm.type}
            onChange={(e) => setEventForm({ ...eventForm, type: e.target.value })}
          >
            {USER_EVENT_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`events.${type}`)}
              </option>
            ))}
          </SelectField>
          <TextAreaField
            id="eventNote"
            label={t("detail.note")}
            rows={3}
            value={eventForm.note}
            onChange={(e) => setEventForm({ ...eventForm, note: e.target.value })}
            maxLength={1000}
            required
          />
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {saving ? t("submitting") : t("detail.addEvent")}
          </button>
        </form>

        <ol className="space-y-4 border-l-2 border-slate-200 pl-5">
          {timeline.map((ev) => (
            <li key={ev._id} className="relative">
              <span className="absolute top-1.5 -left-[27px] h-3 w-3 rounded-full bg-indigo-500 ring-4 ring-slate-50" />
              <p className="text-sm font-medium">{t(`events.${ev.type}`)}</p>
              <p className="text-xs text-slate-500">{formatDateTime(ev.date, locale)}</p>
              {ev.note && ev.type !== "created" && (
                <p className="mt-1 text-sm whitespace-pre-wrap text-slate-700">{ev.note}</p>
              )}
            </li>
          ))}
        </ol>
      </section>

      <div className="border-t border-slate-200 pt-6">
        <button
          onClick={removeCase}
          className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-700 hover:bg-red-50"
        >
          {t("detail.delete")}
        </button>
      </div>
    </div>
  );
}