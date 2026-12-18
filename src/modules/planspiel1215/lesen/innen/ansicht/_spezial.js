// PLANSPIEL-3 · 18.12.2026 — LOT 11 : aides PURES des vues spéciales (Baustelle, Mitarbeiter, Wochenplan).
// Ni React, ni base de données, ni horloge : dates en chaînes ISO, jours de la KW par lesen/innen/kw.js.
// Les vues sont sous la clé planspiel:innen_ansicht_1218 (AUS) ; c'est l'hôte qui la lit (lesen/** ne lit aucune clé).
import { kwGrenzen } from "../kw.js";

export const NICHT_GELESEN = "nicht gelesen";
export const NICHT_GEMESSEN = "nicht gemessen";
export const WOCHENTAGE = Object.freeze(["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]);

const TAG = /^\d{4}-\d{2}-\d{2}$/;
/** « 2026-12-14 » → « 14.12. » ; autre chose → « — ». */
export function tagKurz(d) {
  const s = typeof d === "string" ? d.slice(0, 10) : "";
  return TAG.test(s) ? `${s.slice(8, 10)}.${s.slice(5, 7)}.` : "—";
}
/** Période « 13.12.–19.12. » ; bis absent → « ab 13.12. ». */
export function zeitraum(von, bis) {
  if (!von && !bis) return "—";
  if (!bis) return `ab ${tagKurz(von)}`;
  if (!von) return `bis ${tagKurz(bis)}`;
  return `${tagKurz(von)}–${tagKurz(bis)}`;
}
/** Les 7 jours de la KW : [{ datum, kurz: "Mo", text: "Mo 14.12." }] ; KW illisible → []. */
export function wochenTage(kw) {
  const g = kwGrenzen(kw);
  if (!g) return [];
  return g.tage.map((datum, i) => ({ datum, kurz: WOCHENTAGE[i], text: `${WOCHENTAGE[i]} ${tagKurz(datum)}` }));
}
/** « 2026-W51 » → « KW 51 » */
export function kwText(kw) {
  const m = /^(\d{4})-W(\d{2})$/.exec(typeof kw === "string" ? kw : "");
  return m ? `KW ${+m[2]}` : "KW —";
}
/** Un nombre lisible ou « nicht gemessen » (jamais un 0 inventé). */
export function zahl(v) {
  return typeof v === "number" && Number.isFinite(v) ? String(v) : NICHT_GEMESSEN;
}
export const liste = (v) => (Array.isArray(v) ? v : []);
export const gelesen = (v) => v !== NICHT_GELESEN && v != null;

/** id « mitarbeiter:m1 » → nom par innen.namen (namenRegel), sinon « Mitarbeiter ». */
export function nameVon(innen, id) {
  const n = innen && innen.namen && typeof innen.namen === "object" ? innen.namen[id] : null;
  return typeof n === "string" && n.trim() ? n : "Mitarbeiter";
}

/** Feuille de style des vues spéciales : rem seulement (1px pour les traits), clair / sombre, focus visible. */
export const SPEZIAL_CSS = `
.p3a{--p3a-grund:#ffffff;--p3a-flaeche:#f4f6f8;--p3a-text:#1b2430;--p3a-leise:#5a6675;--p3a-linie:#d5dbe3;
  --p3a-ok:#1f7a4d;--p3a-ok-grund:#e3f4ea;--p3a-luecke:#a4461b;--p3a-luecke-grund:#fbe9df;--p3a-aus:#6b7280;--p3a-aus-grund:#eceef1;
  --p3a-akzent:#1d5fbf;color:var(--p3a-text);font-size:1rem;line-height:1.4}
.p3a[data-thema=dunkel]{--p3a-grund:#141a22;--p3a-flaeche:#1d2530;--p3a-text:#e8edf3;--p3a-leise:#a3afbd;--p3a-linie:#334052;
  --p3a-ok:#6fd29c;--p3a-ok-grund:#173827;--p3a-luecke:#f2a27a;--p3a-luecke-grund:#3e2418;--p3a-aus:#a3a9b3;--p3a-aus-grund:#2a313b;--p3a-akzent:#7fb0ff}
@media (prefers-color-scheme: dark){.p3a:not([data-thema=hell]){--p3a-grund:#141a22;--p3a-flaeche:#1d2530;--p3a-text:#e8edf3;--p3a-leise:#a3afbd;--p3a-linie:#334052;
  --p3a-ok:#6fd29c;--p3a-ok-grund:#173827;--p3a-luecke:#f2a27a;--p3a-luecke-grund:#3e2418;--p3a-aus:#a3a9b3;--p3a-aus-grund:#2a313b;--p3a-akzent:#7fb0ff}}
.p3a *{box-sizing:border-box}
.p3a h3{font-size:1.05rem;margin:0 0 .5rem}
.p3a h4{font-size:.95rem;margin:0 0 .35rem}
.p3a a{color:var(--p3a-akzent)}
.p3a a:focus-visible,.p3a button:focus-visible,.p3a summary:focus-visible{outline:.15rem solid var(--p3a-akzent);outline-offset:.15rem;border-radius:.2rem}
.p3a-unter{margin:.35rem 0 0}
.p3a-leise{color:var(--p3a-leise);font-size:.875rem}
.p3a-band{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;padding:.6rem .75rem;margin:0 0 .75rem;border:1px solid var(--p3a-linie);border-radius:.5rem;background:var(--p3a-flaeche)}
.p3a-chip{display:inline-flex;gap:.35rem;align-items:center;padding:.2rem .55rem;border-radius:1rem;border:1px solid var(--p3a-linie);background:var(--p3a-grund);font-size:.875rem}
.p3a-frise{display:grid;grid-template-columns:1fr;gap:.5rem;margin:0 0 1rem}
@media (min-width:48em){.p3a-frise{grid-template-columns:repeat(7,minmax(0,1fr))}}
.p3a-tag{border:1px solid var(--p3a-linie);border-radius:.5rem;background:var(--p3a-flaeche);padding:.5rem;min-width:0}
.p3a-tag[data-heute=ja]{border-color:var(--p3a-akzent);box-shadow:inset 0 0 0 1px var(--p3a-akzent)}
.p3a-tagkopf{display:flex;justify-content:space-between;font-weight:600;font-size:.9rem;margin:0 0 .4rem}
.p3a-schicht{display:block;border:1px solid var(--p3a-linie);border-radius:.4rem;background:var(--p3a-grund);padding:.45rem .5rem;margin:0 0 .4rem;overflow-wrap:anywhere}
a.p3a-schicht{color:inherit;text-decoration:none}
a.p3a-schicht:hover{border-color:var(--p3a-akzent)}
.p3a-schicht ul{list-style:none;margin:.25rem 0 0;padding:0}
.p3a-schicht li{font-size:.875rem;padding:.1rem 0}
.p3a-zust{display:inline-block;padding:.05rem .45rem;border-radius:.3rem;font-size:.8rem;font-weight:600}
.p3a-zust[data-z=besetzt],.p3a-zust[data-z=ok]{color:var(--p3a-ok);background:var(--p3a-ok-grund)}
.p3a-zust[data-z=luecke],.p3a-zust[data-z=luecken],.p3a-zust[data-z=abwesend]{color:var(--p3a-luecke);background:var(--p3a-luecke-grund)}
.p3a-zust[data-z=storniert],.p3a-zust[data-z=gesperrt],.p3a-zust[data-z=leer]{color:var(--p3a-aus);background:var(--p3a-aus-grund)}
.p3a-gitter{width:100%;border-collapse:collapse;font-size:.875rem}
.p3a-gitter th,.p3a-gitter td{border:1px solid var(--p3a-linie);padding:.35rem;vertical-align:top;text-align:left}
.p3a-namen{list-style:none;margin:.2rem 0 0;padding:0}
.p3a-gitter th[data-heute=ja]{color:var(--p3a-akzent)}
.p3a-gitter th{background:var(--p3a-flaeche)}
.p3a-gitterhuelle{overflow-x:auto;margin:0 0 1rem}
.p3a-karten{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:.75rem;margin:0 0 1rem}
.p3a-karte{border:1px solid var(--p3a-linie);border-radius:.5rem;padding:.6rem .75rem;background:var(--p3a-flaeche)}
.p3a-karte ul{margin:.2rem 0 0;padding-left:1.1rem}
.p3a-zahlen{display:flex;flex-wrap:wrap;gap:.5rem;margin:0 0 .75rem}
@media (max-width:47.99em){.p3a-nurbreit{display:none}}
@media (min-width:48em){.p3a-nurschmal{display:none}}
`;
