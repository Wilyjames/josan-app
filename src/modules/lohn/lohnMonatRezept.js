// ============================================================
//  paie A1 (10.11.2026) — LA RECETTE DU LOHN-MONAT, HORS ÉCRAN.
//
//  L'écran Lohn-Monat (LohnBereich.jsx l. 449-455) passe à `berechneLohnMonat`
//  DIX choses : Einsätze, barème, Konfig, Ist, carte des confirmations,
//  catégories payées (SANS le Büro — n°143, paie séparée), carte des
//  Zeitbefunde (Konstat, décompte du Lohn-Manager), Sonderfälle du plancher
//  8 h, AZK-Geld du mois, Ausgleich d'un mois rouvert.
//
//  Le livre « Lohn » de la Dokumentation se disait « calculé EXACTEMENT comme
//  l'écran » et n'en passait que SIX — et ajoutait les jours Büro. Mesuré sur
//  un monde inventé (Teilzeit 80 h, 14,00 €/h) :
//   · octobre, 88 h travaillées : écran 1 120,00 € (8 h d'Aufbau retenues,
//     −112,00 €) — livre 1 232,00 € ;
//   · novembre, 40 h : écran 672,00 € (+112,00 € du compte) — livre 560,00 € ;
//   · un jour Büro validé (8 h × 15,00 €) d'un Mitarbeiter de chantier :
//     écran 120,00 € — livre 240,00 € (le jour compté ici ET à sa paie Büro).
//
//  Cette fonction EST la recette, écrite une fois pour qui n'a pas de hooks :
//  elle prend les LECTURES brutes des magasins et rend `(monat) => res`. Les
//  briques sont celles de l'écran (`kategorienJeMaBauer`, `azkAuszahlungBauer`,
//  `lohnAusgleichBauer`, `lohnMonatArgumente`, `befundKarte`) — aucun calcul ici.
// ============================================================
import { schluesselKarteNormalisieren, gleicherName } from "../../lib/format.js";
import { befundKarte } from "../zeitbefund/leser.js";
import { berechneLohnMonat } from "./logic.js";
import { kategorienJeMaBauer, lohnMonatArgumente, lohnAusgleichBauer, ausgleichArgument } from "./lohnMonatQuelle.js";
import { azkAuszahlungBauer, azkAuszahlungJeMa } from "./azkAuszahlungMonat.js";
import { kategorienAusDaten } from "./nachweis.js";
import { istBuero } from "../../lib/einsatzbereich.js"; import { lohnFicheSchluessel, lohnZeileSchluessel } from "./lohnGruppeMaId.js";   // M3.w11b · lohn:gruppe_maid_1122
import { monthKey } from "../../lib/dates.js";

/** Les magasins que la recette lit — pour que l'appelant sache quoi charger. */
export const LOHN_MONAT_LAGER = Object.freeze({
  ist: "state:ist", anwesen: "state:anwesen", durchfuehrung: "state:durchfuehrung", antraege: "state:antraege",
  conf2: "state:conf2", zeitbefunde: "state:zeitbefunde", azkEinstellungen: "state:azkeinstellungen",
  merk: "state:nachweis", azkKorrekturen: "state:azkkorrektur", abschluesse: "state:monatsabschluss",
});

/** `lager` : { ist, anwesen, durchfuehrung, antraege, conf2, zeitbefunde, verwaltung (uebersicht),
 *  azkEinstellungen, merk, azkKorrekturen, abschluesse, sonderfaelle (carte de sonderfallRepository.alle()) }.
 *  Un magasin non donné reste « non donné » pour la carte des Zeitbefunde (elle le dit, `magazine`). */
export function lohnMonatRechner({ einsaetze = [], sd, konfig, statusMap = null, lager = {} } = {}) {
  const L = lager || {};
  const ist = L.ist || {};
  const befund = befundKarte({ anwesen: L.anwesen ?? null, ist, antraege: L.antraege ?? null, conf: L.conf2 ?? null, zusatz: L.zeitbefunde ?? null,
    durchfuehrung: L.durchfuehrung == null ? null : schluesselKarteNormalisieren(L.durchfuehrung) });
  const sonderfaelle = L.sonderfaelle ?? undefined;
  const kategorienJeMaFuer = kategorienJeMaBauer({ antraege: L.antraege || null, verwaltung: L.verwaltung || null, sd, einsaetze, ist, befund });
  const azkAuszahlungFuer = azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer, ist, befund,
    azkEinstellungen: L.azkEinstellungen || [], merk: L.merk || {}, azkKorrekturen: L.azkKorrekturen || [] });
  const altQuellen = { antraege: L.antraege || null, verwaltung: L.verwaltung || null, ...azkAuszahlungFuer.quellen };
  const ausgleichFuer = lohnAusgleichBauer({ abschluesse: L.abschluesse || null, altQuellen, einsaetze, sd, konfig, ist, statusMap,
    kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer });
  const rechne = (monat) => berechneLohnMonat(lohnMonatArgumente({ einsaetze, sd, konfig, ist, monat, statusMap,
    kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer, ausgleichFuer }));
  rechne.befund = befund;
  return rechne;
}

// ============================================================
//  paie A4 (10.11.2026) — LA LIGNE DU LOHN-MONAT D'UN SEUL HOMME, pour le
//  Mitarbeiter-Verlauf. Le Verlauf montrait Brutto et Auszahlung par mois SANS
//  le AZK-Geld ni le VMA du Lohn-Monat (Teilzeit 80 h à 14,00 € : octobre 88 h
//  → Lohn-Monat 1 120,00 €, Verlauf 1 232,00 €). Il les LIT désormais sur la
//  ligne de l'unique agrégateur — calculée pour cet homme seul (ses Einsätze,
//  sa carte de catégories, sa chaîne AZK) : la même ligne que celle du mois
//  entier, sans faire tourner la chaîne de toute la maison pour chaque mois.
// ============================================================
/** `(monat) => A | null` — la ligne de `berechneLohnMonat` de `ma` pour ce mois. Mêmes lectures que l'écran. */
export function lohnMonatZeileRechner({ ma, einsaetze = [], sd, konfig, statusMap = null, ist = {}, befund = null, sonderfaelle = undefined,
  antraege = null, verwaltung = null, azkEinstellungen = [], merk = {}, azkKorrekturen = [], ausgleichFuer = null } = {}) {   // LOT K 5 : `ausgleichFuer` = le bâtisseur de la MAISON (useLohnAusgleich / lohnAusgleichBauer) — l'homme y lit SA ligne
  if (!ma || !ma.name) return () => null;
  const eigen = (einsaetze || []).filter((e) => e && gleicherName(e.name, ma.name));
  const key = lohnFicheSchluessel(sd, ma);   // M3.w11b : AUS / nom non partagé = namensSchluessel(ma.name) ; AN, homonyme = « #id » (la clé de SA ligne)
  const buero = istBuero(ma);   // EXT-15 : le personnel Büro n'a ni catégories ni AZK au Lohn de chantier
  const katJe = new Map(); const zeileJe = new Map();
  const kategorienJeMaFuer = (monat) => {
    if (!katJe.has(monat)) {
      const kats = buero ? [] : kategorienAusDaten({ monat, ma, antraege: antraege || [], schulungen: (verwaltung && verwaltung.schulungen) || [],
        feiertage: (sd && sd.zuschlaege && sd.zuschlaege.feiertage) || [], einsaetze: eigen, sd, ist, befund });
      katJe.set(monat, new Map(kats.length ? [[key, kats]] : []));
    }
    return katJe.get(monat);
  };
  return (monat) => {
    if (!/^\d{4}-\d{2}$/.test(String(monat || ""))) return null;
    if (!zeileJe.has(monat)) {
      const azk = azkAuszahlungJeMa({ monat, sd, einsaetze: eigen, kategorienJeMaFuer, ist, befund, azkEinstellungen, azkKorrekturen, merk, personal: buero ? [] : [ma] });
      const res = berechneLohnMonat({ einsaetze: eigen, sd, konfig, ist, monat, statusMap, kategorienJeMa: kategorienJeMaFuer(monat), befund, sonderfaelle, azkAuszahlungJeMa: azk, ...ausgleichArgument(ausgleichFuer, monat) });
      zeileJe.set(monat, res.rows.find((A) => lohnZeileSchluessel(sd, A) === key) || null);
    }
    return zeileJe.get(monat);
  };
}

const naechster = (m) => { const j = +m.slice(0, 4), mo = +m.slice(5, 7); return mo === 12 ? `${j + 1}-01` : `${j}-${String(mo + 1).padStart(2, "0")}`; };
/** Les mois à demander à `lohnMonatZeileRechner` pour un homme : ceux de ses Einsätze et de ses journées de
 *  catégorie, et le mois d'APRÈS chacun (l'Aufbau retenu en M est versé en M+1, même sans Schicht en M+1). */
export function geldMonateVon({ einsaetze = [], kategorien = [], name, bis = null } = {}) {
  const monate = new Set();
  for (const e of einsaetze || []) if (e && e.date && gleicherName(e.name, name)) monate.add(e.date instanceof Date ? monthKey(e.date) : String(e.date).slice(0, 7));
  for (const k of kategorien || []) if (k && /^\d{4}-\d{2}/.test(String(k.datum || ""))) monate.add(String(k.datum).slice(0, 7));
  for (const m of [...monate]) monate.add(naechster(m));
  return [...monate].filter((m) => /^\d{4}-\d{2}$/.test(m) && (!bis || m <= bis)).sort();
}
