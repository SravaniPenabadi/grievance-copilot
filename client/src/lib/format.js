export const formatAmount = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

export const formatDate = (value, locale, options = {}) =>
  new Date(value).toLocaleDateString(locale, options);

export const formatDateTime = (value, locale) =>
  new Date(value).toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });