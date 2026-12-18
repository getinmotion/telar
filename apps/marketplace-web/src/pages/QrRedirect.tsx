/**
 * Respaldo de las rutas cortas de QR (/q/:code).
 * En producción nginx envía /q/* directo a la API, que responde con un 302.
 * Si la petición llega al SPA (dev local o nginx sin ese bloque), reenviamos
 * al mismo endpoint para que el escaneo se registre y nunca se vea un 404.
 */
import { useEffect } from "react";
import { useParams } from "react-router-dom";

const FALLBACK_URL = "/";

const resolveBackendUrl = (): string | undefined => {
  const raw = import.meta.env.VITE_BACKEND_URL as string | undefined;
  if (!raw) return undefined;
  const pageHost = window.location.hostname;
  const isLocalBackend = /\/\/(localhost|127\.0\.0\.1)(:|\/)/.test(raw);
  const pageIsRemote = pageHost !== "localhost" && pageHost !== "127.0.0.1";
  const url =
    isLocalBackend && pageIsRemote
      ? raw.replace(/\/\/(localhost|127\.0\.0\.1)/, `//${pageHost}`)
      : raw;
  return url.replace(/\/+$/, "");
};

const QrRedirect = () => {
  const { code = "" } = useParams<{ code: string }>();

  useEffect(() => {
    const backendUrl = resolveBackendUrl();
    const safeCode = code.replace(/[^A-Za-z0-9_-]/g, "");

    if (!backendUrl || !safeCode) {
      window.location.replace(FALLBACK_URL);
      return;
    }

    window.location.replace(
      `${backendUrl}/qr-links/r/${encodeURIComponent(safeCode)}`,
    );
  }, [code]);

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "#f7f4ef",
        color: "#6e6e6b",
        fontFamily: "Arial, Helvetica, sans-serif",
        fontSize: 13,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
      }}
    >
      Abriendo pasaporte…
    </div>
  );
};

export default QrRedirect;
