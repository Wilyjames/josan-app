// 05.11.2026 · Lot E5 — DAS IPHONE IM BROWSER. Safari auf dem iPhone kennt
// Web-Push NUR in der installierten App (Home-Bildschirm, iOS 16.4+) : im
// Browser-Tab meldet das Gerät « unsupported », und die Einladung schwieg —
// der Mitarbeiter erfuhr nie, warum sein Handy nichts bekommt. Jetzt sagt
// sie es, mit dem Weg (die Installationsseite /download/ zeigt ihn Schritt
// für Schritt). Dieselbe Ruhe « Später ».
export function iosOhneInstallation(nav = typeof navigator === "undefined" ? null : navigator,
  w = typeof window === "undefined" ? null : window) {
  if (!nav) return false;
  const ua = String(nav.userAgent || "");
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && Number(nav.maxTouchPoints) > 1);
  if (!ios || nav.standalone === true) return false;
  try { if (w && w.matchMedia && w.matchMedia("(display-mode: standalone)").matches) return false; } catch { /* alt */ }
  return true;
}
export const installHinweisZeigen = (status, ruht, ios) => !ruht && ios && status === "unsupported";
