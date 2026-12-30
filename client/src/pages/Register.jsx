import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext.jsx";
import Field from "../components/Field.jsx";

export default function Register() {
  const { t, i18n } = useTranslation();
  const { user, loading, register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/" replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register({ ...form, language: i18n.resolvedLanguage });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h1 className="mb-6 text-xl font-semibold">{t("auth.registerTitle")}</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Field
          id="name"
          name="name"
          label={t("auth.name")}
          value={form.name}
          onChange={handleChange}
          autoComplete="name"
          required
        />
        <Field
          id="email"
          name="email"
          type="email"
          label={t("auth.email")}
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
          required
        />
        <Field
          id="password"
          name="password"
          type="password"
          label={t("auth.password")}
          hint={t("auth.passwordHint")}
          value={form.password}
          onChange={handleChange}
          autoComplete="new-password"
          required
        />

        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? t("submitting") : t("auth.register")}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        {t("auth.haveAccount")}{" "}
        <Link to="/login" className="font-medium text-indigo-700 hover:underline">
          {t("auth.login")}
        </Link>
      </p>
    </div>
  );
}