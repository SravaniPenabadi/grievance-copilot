import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../lib/api.js";
import { CATEGORIES } from "../lib/constants.js";
import Field from "../components/Field.jsx";
import { SelectField, TextAreaField } from "../components/FormControls.jsx";

function todayLocal() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export default function NewCase() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    category: "",
    oppositeParty: "",
    amount: "0",
    incidentDate: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await api.post("/cases", { ...form, amount: Number(form.amount) || 0 });
      navigate(`/cases/${data.case._id}`);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold">{t("newCase.title")}</h1>
      <p className="mt-1 mb-6 text-sm text-slate-600">{t("newCase.intro")}</p>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200"
      >
        <Field
          id="title"
          name="title"
          label={t("newCase.caseTitle")}
          hint={t("newCase.caseTitleHint")}
          value={form.title}
          onChange={handleChange}
          maxLength={120}
          required
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            id="category"
            name="category"
            label={t("newCase.category")}
            value={form.category}
            onChange={handleChange}
            required
          >
            <option value="" disabled>
              {t("newCase.selectCategory")}
            </option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t(`categories.${c}`)}
              </option>
            ))}
          </SelectField>

          <Field
            id="oppositeParty"
            name="oppositeParty"
            label={t("newCase.oppositeParty")}
            hint={t("newCase.oppositePartyHint")}
            value={form.oppositeParty}
            onChange={handleChange}
            maxLength={120}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            id="amount"
            name="amount"
            type="number"
            min="0"
            step="1"
            label={t("newCase.amount")}
            hint={t("newCase.amountHint")}
            value={form.amount}
            onChange={handleChange}
          />
          <Field
            id="incidentDate"
            name="incidentDate"
            type="date"
            max={todayLocal()}
            label={t("newCase.incidentDate")}
            value={form.incidentDate}
            onChange={handleChange}
            required
          />
        </div>

        <TextAreaField
          id="description"
          name="description"
          label={t("newCase.description")}
          hint={t("newCase.descriptionHint")}
          value={form.description}
          onChange={handleChange}
          maxLength={5000}
          required
        />

        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <div className="flex items-center justify-end gap-3">
          <Link to="/" className="text-sm text-slate-600 hover:underline">
            {t("newCase.cancel")}
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? t("submitting") : t("newCase.submit")}
          </button>
        </div>
      </form>
    </div>
  );
}