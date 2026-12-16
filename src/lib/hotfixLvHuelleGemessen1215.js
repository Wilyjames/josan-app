// ============================================================
//  REPRISE 16.12.2026 — HOTFIX LV-HÜLLE · clé client `hotfix:lv_huelle_gemessen_1215` (AUS par défaut).
//  Fiche : docs/schalter/hotfix-lv-huelle-gemessen-1215.md.
//  Zwilling · Projekte (« Projekte & Nachträge ») : la tuile « 0 · Hülle reicht nicht · Prognose für 4 Projekte noch
//  nicht gemessen » était un FAUX 0 — le compte portait sur des projets dont la prévision n'est pas mesurée. Clé AN :
//   · « Hülle reicht nicht » et « Nachtrag vorbereiten » ne comptent que les projets MESURÉS (LV-Soll connu ET : Hülle
//     déjà dépassée, ou Prognose calculée, ou Zeitraum terminé). Aucun mesuré → « – … nicht gemessen » ; une partie →
//     « … · X von N gemessen » ; tous → le vrai nombre, « N von N gemessen » ;
//   · « Funktion außerhalb LV » dit ce qu'il compte : une ligne de la liste par Projekt et Funktion (le même nombre),
//     et les Schichten planifiées derrière.
//  AUS (absente, « aus », autre valeur, carte illisible) : l'entrée rendue telle quelle — l'app d'aujourd'hui, à l'octet.
//  Pur : aucun React, aucun DOM ; ne lève jamais. Heures seulement, aucun montant.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const LV_HUELLE_SCHALTER = "hotfix:lv_huelle_gemessen_1215";
const NG = "nicht gemessen";
const de = (n) => Number(n).toLocaleString("de-DE");
const ganz = (x) => (Number.isFinite(Number(x)) && x !== null && x !== "" && Number(x) >= 0 ? Math.round(Number(x)) : null);

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function lvHuelleAn() {
  try { return schalterAn(LV_HUELLE_SCHALTER) === true; } catch { return false; }
}

/**
 * `b` : le Befund des Projekte (après R7). `m` : { mitSoll, ohneProg, huelle, nachtrag, ausserhalb, schichten } —
 * mitSoll = projets actifs avec LV-Soll ; ohneProg = parmi eux, ceux dont la prévision n'est pas mesurée.
 */
export function lvHuelleBefund1215(b, m) {
  try {
    if (!b || !lvHuelleAn() || !m || !Array.isArray(b.zahlen) || b.zahlen.length < 3) return b;
    const n = ganz(m.mitSoll), ohne = ganz(m.ohneProg), huelle = ganz(m.huelle), nt = ganz(m.nachtrag), aus = ganz(m.ausserhalb), sch = ganz(m.schichten);
    if (n == null || ohne == null || huelle == null || nt == null || aus == null) return b;
    const gem = Math.max(0, n - Math.min(n, ohne));
    const basis = !n ? "kein Projekt mit LV-Soll" : `Prognose für ${de(n)} ${n === 1 ? "Projekt" : "Projekte"} fehlt`;
    const zahl = (wert, text) => (gem
      ? { n: wert, text: `${text} · ${de(gem)} von ${de(n)} gemessen`, ton: wert ? "orange" : "ok" }
      : { n: "–", text: `${text} — ${NG} (${basis})`, ton: "info" });
    const zahlen = b.zahlen.slice();
    zahlen[0] = zahl(huelle, "Hülle reicht nicht");
    zahlen[1] = zahl(nt, "Nachtrag vorbereiten");
    zahlen[2] = { n: aus, text: `${aus === 1 ? "Funktion" : "Funktionen"} außerhalb LV (je Projekt)${sch ? ` · ${de(sch)} ${sch === 1 ? "Schicht" : "Schichten"} geplant` : ""}`, ton: aus ? "orange" : "ok" };
    if (!b.ruhig) return { ...b, zahlen };
    const huelleText = gem ? `${de(gem)} von ${de(n)} Projekten gemessen, jedes reicht` : `${NG} (${basis})`;
    return { ...b, zahlen, ruhigText: `Keine geplante Funktion außerhalb des LV — LV-Hülle bis zum Ende: ${huelleText}` };
  } catch { return b; }
}
