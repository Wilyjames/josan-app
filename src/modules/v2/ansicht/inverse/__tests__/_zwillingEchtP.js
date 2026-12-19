// COPIE VERBATIM (pour le banc doublon-strategie-1219 seulement) de src/modules/v2/ansicht/zwilling/echt.js, recopiée le 19.12
// (C2-DEFAUTS-ESSAI-N, I72) sur la pose n, après 3482bb771c (fix:v2_wochen_montag_1218, fenêtre DOSSIER du compte 1) : la partie
// « Strategie 30/90 sur le plan réel » et la clé du fix qu'elle lit. Chemins d'import ajustés d'un niveau ; aucune autre
// modification. Le banc vérifie que l'original, s'il est présent, n'a pas divergé.
import { realZustand } from "../../../ziel/lesen/realZustand.js";
import { strategieVergleich } from "../../../ziel/strategie.js";
import { plusTage } from "../../../kern/index.js";
import { montagVon } from "../../../anschluss/echt.js";
import { schalterAn } from "../../../../../lib/schalterKarte.js";

// fix:v2_wochen_montag_1218 (fenêtre DOSSIER, 18.12 ; bug réel trouvé par le compte 2, C2-RELECTURE-C2-ECRANS B-I1) : l'app range
// `monday` à MINUIT DE BERLIN (« 2026-12-13T23:00:00.000Z » en hiver, ou une Date) ; slice(0, 10) lisait le jour UTC (dimanche)
// → la semaine chargée était dite « nicht gelesen ». Clé AN : le lundi est lu en heure de Berlin (anschluss/echt.js montagVon,
// la lecture du moteur). AUS : la lecture d'hier, à l'octet. Fiche : docs/schalter/fix-v2-wochen-montag-1218.md.
export const WOCHEN_MONTAG_FIX = "fix:v2_wochen_montag_1218";
export function wochenMontagFixAn(an = schalterAn) { try { return an(WOCHEN_MONTAG_FIX) === true; } catch { return false; } }

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);

// ---------------------------------------------------------------- Strategie 30/90 sur le plan réel
export const OPTION_WAHL = Object.freeze([
  Object.freeze({ art: "einstellung", label: "Einstellung" }),
  Object.freeze({ art: "schulung", label: "Schulung mehrerer Freiwilliger" }),
]);
export const AB_WAHL = Object.freeze([7, 14, 30]);

/** Les semaines (lundi) de l'horizon et celles que l'app a chargées. */
export function wochenAbdeckung(weeks, heute, horizontTage, an = schalterAn) {
  const bis = plusTage(heute, horizontTage);
  const montag = (iso) => { const [y, m, d] = iso.split("-").map(Number); const t = new Date(Date.UTC(y, m - 1, d)); const w = (t.getUTCDay() + 6) % 7; return plusTage(iso, -w); };
  const soll = [];
  for (let d = montag(heute); d < bis; d = plusTage(d, 7)) soll.push(d);
  const berlin = wochenMontagFixAn(an);
  const roh = (w) => (berlin && w && w.monday ? montagVon(w) : txt(w && (w.monday || w.tag)));
  const geladen = new Set(liste(weeks).map(roh).filter(Boolean).map((x) => (x.length >= 10 ? montag(x.slice(0, 10)) : x)));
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
