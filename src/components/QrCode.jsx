/* eslint-disable react-refresh/only-export-components -- this module deliberately shares QR rendering and printing */
// ============================================================
//  QrCode — rend un QR SVG (hors-ligne) + une action « Drucken » optionnelle.
//  Le contenu (`value`) est encodé dans la matrice QR, jamais injecté comme
//  markup → dangerouslySetInnerHTML ne porte que notre SVG généré (sûr).
// ============================================================
import { useMemo } from "react";
import { qrSvg } from "../lib/qr.js";
// Les fenêtres d'impression n'héritent d'aucun style de l'app : on leur
// passe la même pile de polices en clair (08.08.2026, police unique).
import { FONT_STACK, FONT_MONO } from "../styles.js";

export function QrCode({ value, size = 160, className, label, badge }) {
  // 11.08 — LE LOGO PREND LE CENTRE, LA PASTILLE DESCEND SOUS LE CODE.
  //
  // La pastille de catégorie (🚗, 📦…) était posée au milieu du QR. Le logo
  // demandé occupe désormais cette place : deux marques au même endroit se
  // seraient recouvertes, et surtout elles auraient mangé le double de
  // modules. La pastille reste — elle dit d'un coup d'oeil de quoi il s'agit —
  // mais à côté du libellé, où elle ne coûte rien au scan.
  const svg = useMemo(() => qrSvg(value, { size }), [value, size]);
  return (
    <span className={"qr-wrap " + (className || "")} style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <span style={{ lineHeight: 0, display: "inline-block", borderRadius: 8, overflow: "hidden" }} dangerouslySetInnerHTML={{ __html: svg }} />
      {(label || badge) && (
        <small className="fns" style={{ maxWidth: size, wordBreak: "break-word", textAlign: "center", fontWeight: 700, letterSpacing: 0.5 }}>
          {badge ? <span aria-hidden style={{ marginRight: 4 }}>{badge}</span> : null}{label}
        </small>
      )}
    </span>
  );
}

// n°289 — UNE PLANCHE VIDE EST UN REFUS, ET UN REFUS EXIGE SON MOTIF.
//
// Mesuré en production le 20.08 : la porte ouvrait une fenêtre SANS une seule
// étiquette (article en Einzel-QR à Bestand 0, en unitaire comme en groupé) et
// l'application ne disait rien — 0 toast, 0 `.etikett`, 0 QR. La porte juge
// donc elle-même, pour TOUS ses appelants (Material comme Fuhrpark), et rend
// le MOTIF au lieu du booléen que personne ne relisait (loi du 09.08 : un
// refus exige son motif).
/** Ce qui empêche une planche d'étiquettes de partir — `null` si rien. */
export function etikettenFehler(items) {
  if (!Array.isArray(items) || !items.length) return "Keine Etiketten für diese Auswahl — nichts zu drucken";
  return null;
}

/** Ouvre une fenêtre d'impression avec un ou plusieurs QR (étiquettes Lager).
 *  Rend `null` quand la planche est ouverte, sinon le MOTIF du refus — que
 *  l'appelant doit montrer à l'écran. */
export function druckeQrEtiketten(items, { titel = "Material-Etiketten" } = {}) {
  const fehler = etikettenFehler(items);
  if (fehler) return fehler;
  const w = typeof window !== "undefined" ? window.open("", "_blank", "width=800,height=900") : null;
  if (!w) return "Druckfenster blockiert — bitte Pop-ups für diese Seite erlauben";
  const karten = (items || []).map((it) => `
    <div class="etikett">
      <div class="qr">${qrSvg(it.value, { size: 150 })}</div>
      <div class="et-name">${it.badge ? `${escapeHtml(it.badge)} ` : ""}${escapeHtml(it.name || "")}</div>
      ${it.sub ? `<div class="et-sub">${escapeHtml(it.sub)}</div>` : ""}
      <div class="et-code">${escapeHtml(it.code || "")}</div>
    </div>`).join("");
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(titel)}</title>
    <style>
      body{font-family:${FONT_STACK};margin:12px}
      .grid{display:flex;flex-wrap:wrap;gap:12px}
      .etikett{border:1px solid #ccc;border-radius:8px;padding:10px;width:180px;text-align:center;page-break-inside:avoid}
      .qr{display:inline-block;line-height:0}
      .et-name{font-weight:700;margin-top:6px;font-size:14px}
      .et-sub{font-size:12px;color:#555}
      .et-code{font-size:10px;color:#888;margin-top:2px;font-family:${FONT_MONO}}
      @media print{ button{display:none} }
    </style></head><body>
    <button onclick="window.print()" style="margin-bottom:10px;padding:8px 14px">Drucken</button>
    <div class="grid">${karten}</div>
    </body></html>`);
  w.document.close();
  return null;
}

function escapeHtml(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

export default QrCode;
