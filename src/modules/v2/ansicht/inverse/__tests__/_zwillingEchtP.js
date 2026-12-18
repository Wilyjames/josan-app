// COPIE VERBATIM (pour le banc doublon-strategie-1219 seulement) de src/modules/v2/ansicht/zwilling/echt.js, commit d07f096c67
// (fenêtre P du compte 1, branches reprise/p-*-1218) : la partie « Strategie 30/90 sur le plan réel ». Chemins d'import
// ajustés d'un niveau ; aucune autre modification. Le banc vérifie que l'original, s'il est présent, n'a pas divergé.
import { realZustand } from "../../../ziel/lesen/realZustand.js";
import { strategieVergleich } from "../../../ziel/strategie.js";
import { plusTage } from "../../../kern/index.js";
const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);

// ---------------------------------------------------------------- Strategie 30/90 sur le plan réel
export const OPTION_WAHL = Object.freeze([
  Object.freeze({ art: "einstellung", label: "Einstellung" }),
  Object.freeze({ art: "schulung", label: "Schulung mehrerer Freiwilliger" }),
]);
export const AB_WAHL = Object.freeze([7, 14, 30]);

/** Les semaines (lundi) de l'horizon et celles que l'app a chargées. */
export function wochenAbdeckung(weeks, heute, horizontTage) {
  const bis = plusTage(heute, horizontTage);
  const montag = (iso) => { const [y, m, d] = iso.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1, d)); const w = (t.getUTCDay() + 6) % 7; return plusTage(iso, -w); };
  const soll = [];
  for (let d = montag(heute); d < bis; d = plusTage(d, 7)) soll.push(d);
  const geladen = new Set(liste(weeks).map((w) => txt(w && (w.monday || w.tag))).filter(Boolean).map((x) => (x.length >= 10 ? montag(x.slice(0, 10)) : x)));
  return { soll, gelesen: soll.filter((d) => geladen.has(d)), fehlt: soll.filter((d) => !geladen.has(d)) };
}

/**
 * @param stand   appStand() : { weeks, sd, verf } ou null
 * @param o.heute « AAAA-MM-JJ » ; o.horizontTage 30 | 90 ; o.optionen [{ art, anzahl, funktion, abTage, kosten? (€) }]
 */
export function strategieEcht(stand, { heute, horizontTage = 30, optionen = [] } = {}) {
  if (!stand || !Array.isArray(stand.weeks) || !stand.weeks.length) return { gelesen: false, grund: "Der Wochenplan ist in dieser Sitzung nicht geladen: öffne den Wochenplan, dann neu rechnen." };
  const abdeckung = wochenAbdeckung(stand.weeks, heute, horizontTage);
  const bis = plusTage(heute, horizontTage);
  const rz = realZustand({ wochen: stand.weeks, stammdaten: stand.sd || null, verf: stand.verf || null, von: heute, bis, mitRichter: false });
  const funktionen = [...new Set(rz.zustand.engagements.flatMap((e) => e.posten.map((p) => p.funktion)))].sort();
  const opt = liste(optionen).map((o, i) => ({
    id: `${o.art}-${i + 1}`, art: o.art, label: o.label, anzahl: Math.max(1, Math.trunc(Number(o.anzahl) || 1)), funktion: txt(o.funktion) || funktionen[0] || "",
    verfuegbarAb: plusTage(heute, Number(o.abTage) || 14),
    ...(Number.isFinite(Number(o.kosten)) && o.kosten !== "" && o.kosten != null ? { kosten: { betrag: Number(o.kosten), quelle: "Eingabe" } } : {}),
  }));
  const r = strategieVergleich({ mandat: rz.mandat, zustand: rz.zustand, heute, horizontTage, optionen: opt });
  return { gelesen: true, abdeckung, funktionen, stand: rz.stand, ergebnis: r, kopie: true, schreibt: false };
}
