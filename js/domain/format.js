/**
 * Formatação de valores (funções puras).
 */

export function formatCurrency(value, currency = "BRL") {
  const locale = currency === "BRL" ? "pt-BR" : "en-US";
  return parseFloat(value).toLocaleString(locale, {
    style: "currency",
    currency,
  });
}

/** Escapa texto do usuário antes de inserir via innerHTML (evita XSS). */
export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
