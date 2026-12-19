// ============================================================
//  V2 · ZEIT · lage.js (R-A, vague 2) — CE QUE MONTRENT LES ÉCRANS (concept ch. 02.1 à 02.5).
//   2.1  frageSchluessel / gemeinsamerVerdikt : une même question (engagement, fenêtre, domaine) rend LE MÊME verdict
//        — même id, même état — que l'on vienne de Lage, du Wochenplan ou du Vergleich. La vue ne change que le libellé.
//   2.2  bestaetigungsLuecke : « 69 Std. noch zu klären », 75,4 %, chaque Schicht selon son dernier état ; une annulation
//        sort du besoin net à sa date d'effet et reste visible dans la réconciliation.
//   2.3  deckungUndMachbarkeit : « −53 » (journées-personnes par fonction) et « 6 offen · machbar » (bloc par bloc)
//        coexistent ; on dit pourquoi, et ce qui manque pour engager Josan (créneaux, identité commune).
//   2.4  vergleichBericht : chaque résultat dit les objets recalculés, ceux laissés inchangés et les sources non lues.
//   2.5  abhaengigeSchluesse : une conclusion qui dépend d'une source non lue reste en attente.
//  PUR : importe seulement le kern et l0.
// ============================================================
import { verdikt, stabileId } from "../kern/verdikt.js";
import { messwert, anteil } from "../l0/messung.js";   import { schlussVeraltetAn, schluesseNachZustand } from "./schlussFolge.js";   // A16 · fix:schluss_veraltet_1219 (AUS : comme avant)

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;
const de = (x) => R1(x).toLocaleString("de-DE", { maximumFractionDigits: 1 });

export const ANSICHTEN = Object.freeze(["lage", "wochenplan", "vergleich"]);
const ANSICHT_WORT = { lage: "Lage", wochenplan: "Wochenplan", vergleich: "Vergleich" };

/** La clé d'une question : indépendante de la vue qui la pose. */
export function frageSchluessel({ engagementId, segment, domaene }) {
  return stabileId(engagementId, segment, domaene);
}

/**
 * Le verdict d'une question, vu depuis une vue. `pruefen(eingabe)` est LE calcul commun (moteur V2) ; la vue ne le refait pas.
 * → { ansicht, verdikt, titel }  (titel : seul ce libellé dépend de la vue)
 */
export function gemeinsamerVerdikt(ansicht, eingabe, pruefen) {
  if (!ANSICHTEN.includes(ansicht)) throw new TypeError(`Ansicht unbekannt: ${ansicht}`);
  const r = pruefen(eingabe);
  const v = verdikt({ engagementId: eingabe.engagementId, segment: eingabe.segment, domaene: eingabe.domaene, ...r });
  return { ansicht, verdikt: v, titel: `${ANSICHT_WORT[ansicht]} · ${txt(eingabe.engagementId)}` };
}

/**
 * 2.2 · la confirmation à examiner.
 * @param schichten [{ id, stunden, stand: "bestaetigt"|"offen"|"storniert"|"ohne_bestaetigung_gearbeitet", wirksamAb?, ueberfaellig? }]
 */
export function bestaetigungsLuecke(schichten = [], { tag = "" } = {}) {
  const netto = schichten.filter((s) => s.stand !== "storniert");
  const sum = (l) => R1(l.reduce((a, s) => a + Number(s.stunden || 0), 0));
  const geplant = sum(netto), bestaetigt = sum(netto.filter((s) => s.stand === "bestaetigt"));
  const luecke = R1(geplant - bestaetigt);
  const q = anteil(messwert({ wert: bestaetigt, einheit: "Std." }), messwert({ wert: geplant, einheit: "Std." }), { bedarfFestgestellt: true });
  return {
    geplant, bestaetigt, luecke, quote: q,
    satz: `${de(luecke)} Std. noch zu klären · ${de(bestaetigt)} von ${de(geplant)} Std. bestätigt${tag ? ` · ${tag}` : ""}`,
    offen: netto.filter((s) => s.stand === "offen").map((s) => ({ id: s.id, stunden: s.stunden, ueberfaellig: !!s.ueberfaellig })),
    ueberfaellig: netto.filter((s) => s.stand === "offen" && s.ueberfaellig).length,
    storniert: schichten.filter((s) => s.stand === "storniert").map((s) => ({ id: s.id, stunden: s.stunden, wirksamAb: s.wirksamAb || null })),
    anomalie: netto.filter((s) => s.stand === "ohne_bestaetigung_gearbeitet").map((s) => ({ id: s.id, text: "gearbeitet ohne vorherige Bestätigung" })),
    verlust: null,                                  // jamais une perte : seulement « zu klären »
  };
}

/**
 * 2.3 · « −53 » et « 6 offen · machbar ».
 * @param deckung      { personentageFehlen, kw }            prévision par fonction (journées-personnes, capacité connue)
 * @param machbarkeit  { offen, machbar }                     contrôle bloc par bloc
 * @param gemeinsam    résultat l0 postenEinmal | null         contrôle commun (si lancé)
 */
export function deckungUndMachbarkeit({ deckung, machbarkeit, gemeinsam = null, paar = null, readFrom = null }) {   // A50 (fix:v2_fermeture_1219 AN) : « noch offen » seulement si paar === false
  const zeilen = [
    { key: "deckung", satz: `${deckung.personentageFehlen} Personentage fehlen rechnerisch · KW ${deckung.kw} · nach Funktion`,
      misst: "Fehlende Personentage je Funktion gegen die bekannte Kapazität", fehlt: "Uhrzeiten, gemeinsame Identität mehrfach qualifizierter Personen, Verfügbarkeitstage" },
    { key: "machbarkeit", satz: `${machbarkeit.offen} offene Stellen einzeln geprüft${gemeinsam ? "" : !(readFrom && readFrom["fix:v2_fermeture_1219"] === "an") || paar === false ? " · gemeinsame Besetzung noch offen" : paar === true ? " · Ergebnis der gemeinsamen Prüfung nicht gelesen" : " · gemeinsame Prüfung nicht gelesen"}`,
      misst: "Prüfung je Baustelle und Tag; ein Block kann mehrere Posten haben", fehlt: "eine gleichzeitige Lösung mit Mitteln und Bestätigungen" },
  ];
  if (gemeinsam) zeilen.push({ key: "gemeinsam", satz: `${gemeinsam.gedeckt} von ${gemeinsam.posten} Posten gemeinsam besetzbar · ${gemeinsam.fehlen} fehlen`, misst: "Eine Person, ein Posten je Zeitfenster, alle Funktionen", fehlt: gemeinsam.vollstaendig ? "" : "Suche abgebrochen" });
  return {
    zeilen, widerspruch: false,
    erklaerung: "Beide Zahlen stimmen: sie messen Verschiedenes. Wie viele Personen fehlen, sagt erst die gemeinsame Prüfung nach Tag, Ort und Funktion.",
    einstellungenOffen: gemeinsam ? null : "Anzahl der Einstellungen unbestimmt",
  };
}

/** 2.4 · ce qu'un résultat de comparaison a vraiment recalculé. */
export function vergleichBericht({ neuBerechnet = [], unveraendert = [], quellen = {} }) {
  const nichtGelesen = Object.entries(quellen).filter(([, z]) => z !== "gelesen").map(([k]) => k).sort();
  return { neuBerechnet: [...neuBerechnet].sort(), unveraendert: [...unveraendert].sort(), nichtGelesen,
    text: `${neuBerechnet.length} neu berechnet · ${unveraendert.length} unverändert${nichtGelesen.length ? ` · nicht gelesen: ${nichtGelesen.join(", ")}` : ""}` };
}

/** 2.5 · chaque conclusion dit ses sources ; une source non lue la met en attente. */
export function abhaengigeSchluesse(schluesse = [], quellen = {}, { readFrom = null } = {}) {   if (schlussVeraltetAn(readFrom)) return schluesseNachZustand(schluesse, quellen);   // A16 : la règle 13.3 (veraltet + fest → ungültig)
  return schluesse.map((s) => {
    const fehlt = (s.braucht || []).filter((q) => quellen[q] !== "gelesen");
    return { ...s, stand: fehlt.length ? "wartet" : "gilt", text: fehlt.length ? `wartet auf: ${fehlt.join(", ")} (nicht gelesen)` : txt(s.text) };
  });
}
