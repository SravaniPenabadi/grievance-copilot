import { useTranslation } from "react-i18next";

const STYLES = {
  draft: "bg-slate-100 text-slate-700",
  filed: "bg-blue-100 text-blue-700",
  escalated: "bg-amber-100 text-amber-800",
  resolved: "bg-green-100 text-green-700",
};

export default function StatusBadge({ status }) {
  const { t } = useTranslation();
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status] ?? STYLES.draft}`}
    >
      {t(`status.${status}`)}
    </span>
  );
}