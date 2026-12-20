// ============================================================
//  Z1 · Q3 (13.12.2026) — A1 : le Planungsassistent reçoit le Soll de couverture de la boucle (clé
//  zwilling:q3_konzept_1213). PUR : ni React, ni réseau.
//   · Le Soll du maillon 2 « Geplant » vient de la boucle (zwilling_soll_lesen) : celui de la Leitung (ziel glied:2,
//     einheit anteil), sinon le Startwert du concept (STARTWERTE[2] = 100 %), dans l'ordre de sollAbleiten — la même
//     règle que la chaîne de l'heure (StundenKette.jsx). L'origine est toujours dite ; une lecture tombée le dit aussi.
//   · L'Ist : la part « Geplant » de la semaine SI le brouillon est repris (Schichten qui comptent + postes pourvus par
//     le brouillon, sur Schichten + postes ouverts ; même mesure que « Lücke in Stunden » : stundenSumme, heures du
//     plan, pause non déduite). Une heure inconnue n'est jamais un zéro : un poste sans heures → « nicht gemessen ».
// ============================================================
import { sollAbleiten, STARTWERTE } from "../stundenKette.js";
import { stundenSumme } from "../etape5/impakt.js";
import { geplanteSchicht } from "../../../lib/woche.js"; import { weekEinsaetzeLage as weekEinsaetze } from "../../../lib/weekEinsaetzeLage.js";   // fix:v2_lage_schnell3_1220 (AUS : weekEinsaetze de woche.js)
import { istKeinName } from "../../../lib/dispo/wocheErsetzenPlan.js";
import { offenePosten } from "../../../lib/planung/wochenVorschlag.js"; import { prognoseKlarAn, abdeckungIst } from "../../../lib/hotfixPrognoseKlar1216.js";   // FIX-CHIFFRES 16.12 G20

const R1 = (x) => Math.round(x * 10) / 10;
const zahl = (v) => { const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN; return Number.isFinite(n) ? n : null; };

/** Le Soll de couverture depuis la lecture de la boucle. `lesung` : le retour de sollLesen ({ soll: [...] } ou { fehler }). */
export function abdeckungsSoll(lesung) {
  const liste = lesung && !lesung.fehler && Array.isArray(lesung.soll) ? lesung.soll : [];
  const l = liste.find((x) => x && x.ziel === "glied:2" && x.einheit === "anteil" && zahl(x.wert) !== null);
  const s = sollAbleiten({
    leitung: l ? { wert: zahl(l.wert), stand: l.stand || null, bestaetigt: l.art === "bestaetigt" } : null,
    start: STARTWERTE[2],
  });
  return { ...s, gelesen: !!(lesung && !lesung.fehler), code: lesung && lesung.fehler ? String(lesung.code || "") : "" };
}

/**
 * La semaine face au Soll de « Geplant », brouillon compris. Mesure de la chaîne : maillon 1 = toutes les Schichten du
 * plan qui portent un nom (Ausfälle compris, « Kein Bestellung » exclu) PLUS les postes encore ouverts de la semaine
 * entière (offenePosten : une fonction sans nom) ; maillon 2 = les Schichten qui comptent (geplanteSchicht) PLUS les
 * postes que le brouillon pourvoit. Heures du plan (stundenSumme, pause non déduite) des deux côtés.
 * `zeilen` : `wochenVorschlag(...).zeilen`. → { soll, basisStunden, geplantStunden, vorgeschlagenStunden, anteil,
 * fehlenStunden, stand } ; `stand` : erreicht | darunter | ungemessen | leer.
 */
export function abdeckungsLage(soll, { week = null, zeilen = [] } = {}) {
  const plan = week && Array.isArray(week.blocks) ? weekEinsaetze(week).filter((e) => e && !istKeinName(e.name)) : [];
  const offen = week && Array.isArray(week.blocks) ? offenePosten(week) : [];
  const vorgeschlagen = (Array.isArray(zeilen) ? zeilen : []).filter((z) => z && z.vorschlag);
  const b1 = stundenSumme(plan), b2 = stundenSumme(offen);
  const g1 = stundenSumme(plan.filter((e) => geplanteSchicht(e))), v = stundenSumme(vorgeschlagen);
  const basis = { soll, posten: plan.length + offen.length, offen: offen.length, vorgeschlagen: vorgeschlagen.length, basisStunden: null, geplantStunden: null, vorgeschlagenStunden: v.stunden, anteil: null, fehlenStunden: null };
  if (!basis.posten) return { ...basis, stand: "leer" };
  const alleBekannt = b1.bekannt === b1.gesamt && b2.bekannt === b2.gesamt && v.bekannt === v.gesamt;
  const basisH = R1((b1.stunden || 0) + (b2.stunden || 0));
  if (!soll || !alleBekannt || !basisH) return { ...basis, stand: "ungemessen" };
  const geplantH = R1((g1.stunden || 0) + (v.stunden || 0));
  const anteil = Math.round((geplantH / basisH) * 1000) / 1000;
  const fehlen = Math.max(0, R1(soll.wert * basisH - geplantH));
  return { ...basis, basisStunden: basisH, geplantStunden: geplantH, vorgeschlagenStunden: v.stunden || 0, anteil, fehlenStunden: fehlen, stand: fehlen > 0 ? "darunter" : "erreicht" };
}

// Espace insécable entre le nombre et l'unité : « 80 % » ne se coupe pas à 390 px.
const pz = (a) => `${String(Math.round(a * 1000) / 10).replace(".", ",")}\u00a0%`;
const h = (x) => `${String(x).replace(".", ",")}\u00a0Std.`;

/** Les phrases (allemand) : la pastille, la ligne, l'origine du Soll. */
export function abdeckungsText(lage) {
  const s = lage && lage.soll;
  const herkunft = !s ? "Kein Soll" : s.quelle === "leitung"
    ? `${s.label}${s.bestaetigt ? " (bestätigt)" : ""}`
    : lage.soll.gelesen ? `${s.label} — die Leitung hat für „Geplant“ nichts festgelegt` : `${s.label} — Soll der Leitung gerade nicht lesbar`;
  if (!lage || lage.stand === "leer") return { pille: "Kein Posten", satz: "Diese Woche hat keine Schicht im Plan.", herkunft };
  if (lage.stand === "ungemessen") return { pille: `Soll ${pz(s.wert)}`, satz: "Abdeckung nicht gemessen — nicht jede Schicht hat Uhrzeiten im Plan.", herkunft };
  const ist = prognoseKlarAn() ? abdeckungIst(h(lage.geplantStunden), h(lage.basisStunden), pz(lage.anteil)) : `Mit dem Vorschlag ${h(lage.geplantStunden)} von ${h(lage.basisStunden)} geplant (${pz(lage.anteil)})`;   // G20 (hotfix:prognose_klar_1216) : la pause dite ; AUS : hier
  return lage.stand === "erreicht"
    ? { pille: "Soll erreicht", satz: `${ist} — Soll ${pz(s.wert)} erreicht.`, herkunft }
    : { pille: `${h(lage.fehlenStunden)} unter Soll`, satz: `${ist} — für das Soll von ${pz(s.wert)} fehlen ${h(lage.fehlenStunden)}`, herkunft };
}
