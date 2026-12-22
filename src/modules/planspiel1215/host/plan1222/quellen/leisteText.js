// C2-PLAN-QUELLEN 1222 — les mots de la ligne « Quellen » (PUR) et sa feuille (rem seulement, 1px pour le trait).
import { GRUND_TEXT } from "./halten.js";

const TAG = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric" });
const UHR = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
/** « 08:12 Uhr », et le jour devant s'il n'est pas celui de `jetzt`. null = heure inconnue. */
export function standWort(iso, jetzt = new Date()) {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return null;
  return TAG.format(d) === TAG.format(jetzt) ? `${UHR.format(d)} Uhr` : `${TAG.format(d)}, ${UHR.format(d)} Uhr`;
}
const vonWann = (iso, jetzt) => { const w = standWort(iso, jetzt); return w ? `Stand von ${w}` : "älterer Stand, Uhrzeit unbekannt"; };

/** PUR : une source → { zeichen, wort, satz }. */
export function quelleZeile(s, jetzt = new Date()) {
  const grund = GRUND_TEXT[s.grund] || "";
  if (s.zustand === "gelesen") return { zeichen: "✓", wort: "gelesen", satz: standWort(s.gelesenAm, jetzt) || "" };
  if (s.zustand === "leer") return { zeichen: "–", wort: "noch nichts erfasst", satz: `Gelesen um ${standWort(s.gelesenAm, jetzt) || "unbekannter Zeit"}, es gibt noch keinen Eintrag.` };
  if (s.zustand === "gehalten") return { zeichen: "◷", wort: vonWann(s.gelesenAm, jetzt), satz: `${grund} Die letzten Werte bleiben stehen.` };
  if (s.zustand === "kein_recht") return { zeichen: "·", wort: "kein Recht", satz: grund };
  if (s.zustand === "aus") return { zeichen: "·", wort: "ausgeschaltet", satz: grund };
  if (s.zustand === "teilweise") {
    const t = (s.teile || []).map((x) => (x.zustand === "gehalten" ? `${x.name}: ${vonWann(x.gelesenAm, jetzt)}` : `${x.name}: nicht gelesen`));
    return { zeichen: "◐", wort: "teilweise gelesen", satz: `${t.join(". ")}.` };
  }
  return { zeichen: "○", wort: "nicht gelesen", satz: grund };
}
export const RANG = { nicht_gelesen: 0, teilweise: 1, gehalten: 2, leer: 3, aus: 4, kein_recht: 5, gelesen: 6 };
/** PUR : la phrase fermée. */
export function quellenSumme(liste) {
  const n = (z) => liste.filter((s) => s.zustand === z).length, teile = [];
  const dazu = (z, wort) => { const k = n(z); if (k) teile.push(`${k} ${wort}`); };
  dazu("nicht_gelesen", "nicht gelesen"); dazu("teilweise", "teilweise gelesen"); dazu("gehalten", "mit älterem Stand");
  const gut = n("gelesen") + n("leer");
  return { heil: !teile.length, text: teile.length ? `${teile.join(" · ")} · ${gut} gelesen` : gut ? `alle ${gut} gelesen` : "werden gelesen …" };
}

export const LEISTE_CSS = `
.pq1222{margin:.5rem 0 0;padding:.5rem .75rem;border:1px solid var(--ps-rand2,var(--linie));border-radius:.875rem;background:var(--ps-kn,var(--flaeche));color:var(--tx-body);font-size:var(--fs-sm);line-height:1.4}
.pq1222-kopf{display:flex;flex-wrap:wrap;align-items:center;gap:.25rem .75rem}
.pq1222 button{min-height:2.75rem;padding:0 .75rem;border:1px solid var(--ps-rand2,var(--linie));border-radius:.75rem;background:transparent;color:var(--tinte);font:inherit;font-weight:700;cursor:pointer}
.pq1222 button:focus-visible{outline:.125rem solid var(--ps-cyan,var(--akzent));outline-offset:.125rem}
.pq1222 .pq1222-auf{flex:1 1 14rem;text-align:left;border-color:transparent;padding-left:0}
.pq1222[data-heil="nein"] .pq1222-auf span{color:var(--st-warn)}
.pq1222 ul{list-style:none;margin:.5rem 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,18rem),1fr));gap:.375rem 1rem}
.pq1222 li{min-width:0;padding:.375rem 0;border-top:1px solid var(--ps-rand,var(--linie));overflow-wrap:anywhere}
.pq1222 li b{color:var(--tinte)}
.pq1222 li small{display:block;font-size:inherit;color:var(--tx-muted)}
`;

