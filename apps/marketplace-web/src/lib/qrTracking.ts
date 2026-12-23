/**
 * Medición agregada de páginas de QR servidas directamente (sin redirección),
 * p. ej. /q/ta01. Solo envía código y tipo de evento: nada personal.
 * Los fallos se ignoran a propósito: la medición nunca debe afectar la página.
 */
import { telarApiPublic } from "@/integrations/api/telarApi";

const apiUrl = (path: string): string | null => {
  const base = telarApiPublic.defaults.baseURL;
  if (!base) return null;
  return `${base.replace(/\/+$/, "")}${path}`;
};

const post = (url: string) => {
  try {
    if (typeof navigator !== "undefined" && navigator.sendBeacon?.(url)) return;
    void fetch(url, { method: "POST", keepalive: true, mode: "cors" }).catch(() => undefined);
  } catch {
    return;
  }
};

export const trackQrPageView = (code: string) => {
  const url = apiUrl(`/qr-links/scan/${encodeURIComponent(code)}`);
  if (url) post(url);
};

export const trackQrEvent = (code: string, eventType: string) => {
  const url = apiUrl(
    `/qr-links/events/${encodeURIComponent(code)}/${encodeURIComponent(eventType)}`,
  );
  if (url) post(url);
};
