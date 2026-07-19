// ============================================================
//  QrCode — rend un QR SVG (hors-ligne) + une action « Drucken » optionnelle.
//  Le contenu (`value`) est encodé dans la matrice QR, jamais injecté comme
//  markup → dangerouslySetInnerHTML ne porte que notre SVG généré (sûr).
// ============================================================
import { useMemo } from "react";
import { qrSvg } from "../lib/qr.js";

export function QrCode({ value, size = 160, className, label }) {
  const svg = useMemo(() => qrSvg(value, { size }), [value, size]);
  return (
    <span className={"qr-wrap " + (className || "")} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <span style={{ lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
      {label && <small className="fns" style={{ maxWidth: size, wordBreak: "break-word", textAlign: "center" }}>{label}</small>}
    </span>
  );
}

/** Ouvre une fenêtre d'impression avec un ou plusieurs QR (étiquettes Lager). */
export function druckeQrEtiketten(items, { titel = "Material-Etiketten" } = {}) {
  const w = typeof window !== "undefined" ? window.open("", "_blank", "width=800,height=900") : null;
  if (!w) return false;
  const karten = (items || []).map((it) => `
    <div class="etikett">
      ${qrSvg(it.value, { size: 150 })}
      <div class="et-name">${escapeHtml(it.name || "")}</div>
      ${it.sub ? `<div class="et-sub">${escapeHtml(it.sub)}</div>` : ""}
      <div class="et-code">${escapeHtml(it.code || "")}</div>
    </div>`).join("");
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(titel)}</title>
    <style>
      body{font-family:system-ui,Arial,sans-serif;margin:12px}
      .grid{display:flex;flex-wrap:wrap;gap:12px}
      .etikett{border:1px solid #ccc;border-radius:8px;padding:10px;width:180px;text-align:center;page-break-inside:avoid}
      .et-name{font-weight:700;margin-top:6px;font-size:14px}
      .et-sub{font-size:12px;color:#555}
      .et-code{font-size:10px;color:#888;margin-top:2px;font-family:monospace}
      @media print{ button{display:none} }
    </style></head><body>
    <button onclick="window.print()" style="margin-bottom:10px;padding:8px 14px">Drucken</button>
    <div class="grid">${karten}</div>
    </body></html>`);
  w.document.close();
  return true;
}

function escapeHtml(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export default QrCode;
