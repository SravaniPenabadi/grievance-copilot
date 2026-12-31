import { Fragment, useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../lib/api.js";

const BLANK_RE = /(\[[^\]]*\])/g;

// Highlights [____] blanks and [instructions] so nothing gets sent unfilled
function Highlight({ text }) {
  return text.split(BLANK_RE).map((part, i) =>
    part.startsWith("[") && part.endsWith("]") ? (
      <mark key={i} className="rounded bg-yellow-100 px-0.5">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

function Block({ block }) {
  switch (block.type) {
    case "heading":
      return <h3 className="mt-5 mb-1 text-sm font-semibold text-indigo-700">{block.text}</h3>;

    case "kv":
      return (
        <dl className="grid grid-cols-[9rem_1fr] gap-x-3 gap-y-1 text-sm">
          {block.rows.map(([k, v], i) => (
            <Fragment key={i}>
              <dt className="font-medium">{k}</dt>
              <dd className="break-words">
                <Highlight text={v} />
              </dd>
            </Fragment>
          ))}
        </dl>
      );

    case "list": {
      const Tag = block.ordered ? "ol" : "ul";
      return (
        <Tag className={`ml-5 space-y-1 text-sm ${block.ordered ? "list-decimal" : "list-disc"}`}>
          {block.items.map((item, i) => (
            <li key={i}>
              <Highlight text={item} />
            </li>
          ))}
        </Tag>
      );
    }

    default:
      return (
        <p className="mt-2 text-sm whitespace-pre-wrap">
          <Highlight text={block.text} />
        </p>
      );
  }
}

export default function Draft() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { t } = useTranslation();

  const authority = params.get("authority");
  const query = authority ? `?authority=${encodeURIComponent(authority)}` : "";

  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    api
      .get(`/cases/${id}/draft${query}`)
      .then((data) => {
        if (!cancelled) setDraft(data.draft);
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
  }, [id, query]);

  const downloadPdf = async () => {
    setError("");
    setDownloading(true);
    try {
      const blob = await api.getBlob(`/cases/${id}/draft/pdf${query}`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `complaint-${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloading(false);
    }
  };

  const backLink = (
    <Link to={`/cases/${id}`} className="text-sm text-indigo-700 hover:underline">
      {t("draft.back")}
    </Link>
  );

  if (loading) return <p className="text-slate-500">{t("loading")}</p>;

  if (!draft) {
    return (
      <div className="space-y-4">
        {backLink}
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        {backLink}
        <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold">{t("draft.title")}</h1>
            {draft.authority && (
              <p className="mt-1 text-sm text-slate-600">
                {t("draft.addressedTo")}: <span className="font-medium">{draft.authority.name}</span>
              </p>
            )}
          </div>
          <button
            onClick={downloadPdf}
            disabled={downloading}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {downloading ? t("draft.preparing") : t("draft.download")}
          </button>
        </div>
      </div>

      {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {draft.warnings.map((w) => (
        <p key={w} className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
          {t(`draft.warnings.${w}`)}
        </p>
      ))}

      <div className="rounded-xl bg-indigo-50 p-4 text-sm">
        <p className="mb-2 font-medium text-indigo-900">{t("draft.notesTitle")}</p>
        <ul className="ml-5 list-disc space-y-1 text-indigo-900">
          {draft.notes.map((n) => (
            <li key={n}>{t(`draft.notes.${n}`)}</li>
          ))}
          <li>{t("draft.englishOnly")}</li>
        </ul>
      </div>

      <article className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <h2 className="mb-3 border-b border-indigo-200 pb-2 text-lg font-semibold">{draft.title}</h2>
        {draft.blocks.map((block, i) => (
          <Block key={i} block={block} />
        ))}
      </article>
    </div>
  );
}