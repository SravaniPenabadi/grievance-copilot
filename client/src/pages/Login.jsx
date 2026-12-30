import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext.jsx";
import Field from "../components/Field.jsx";

export default function Login() {
  const { t } = useTranslation();
  const { user, loading, login } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const from = location.state?.from?.pathname || "/";
  if (!loading && user) return <Navigate to={from} replace />;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(form.email, form.password);
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <h1 className="mb-6 text-xl font-semibold">{t("auth.loginTitle")}</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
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
          value={form.password}
          onChange={handleChange}
          autoComplete="current-password"
          required
        />

        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? t("submitting") : t("auth.login")}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        {t("auth.noAccount")}{" "}
        <Link to="/register" className="font-medium text-indigo-700 hover:underline">
          {t("auth.register")}
        </Link>
      </p>
    </div>
  );
}