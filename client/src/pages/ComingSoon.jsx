import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function ComingSoon() {
  const { t } = useTranslation();
  return (
    <div className="text-center">
      <p className="text-slate-600">{t("comingSoon")}</p>
      <Link to="/" className="mt-4 inline-block text-indigo-700 hover:underline">
        {t("backToDashboard")}
      </Link>
    </div>
  );
}