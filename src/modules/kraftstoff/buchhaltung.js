// ============================================================
//  HOTFIX-FLOTTE · BUCHHALTUNG KRAFTSTOFF (complement 2 de Proprietaire, 12:15Z).
//  « un recapitulatif de TOUTES les depenses de carburant, avec analyse » :
//  par semaine, mois, Mitarbeiter, Baustelle, vehicule et type (plan /
//  punktuell / nicht zugeordnet) ; pour chaque semaine prevision + tolerance,
//  reel, ecart, Begruendung, statut ; tendances, plus grosses depenses,
//  €/km et l/100 km par vehicule, anomalies ; export CSV de la periode.
//
//  LECTURE ET ANALYSE SEULEMENT : aucune ecriture, aucune paie. PUR : ni
//  horloge, ni magasin, ni reseau. L argent d une depense = `betragDerAnfrage`
//  (le meme juge que le Verbrauch) ; seules les depenses LIBEREES comptent.
// ============================================================
import { berlinTag } from "../../lib/dates.js"; import { csvFeld } from "../../lib/export/datev.js";
import { clean } from "../../lib/format.js";
import { istGenehmigt, betragDerAnfrage, anfrageZeitpunkt } from "./logic.js";
import { ausgabeTyp, wocheDerAusgabe, wochenSollIst, AUSGABE_TYP_WORT } from "./wochenPrognose.js";
import { VERBRAUCH_SCHWELLE_STANDARD } from "./verbrauchSchaetzung.js";

const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;

// BA-05 / K-01 (M2.audit-flotte) : `schichtInfo.datum` est un libellé d'écran (« 07.10.26 ») ; `new Date()`
// le lisait mois et jour inversés ou Invalid. Le jour vient de l'autorité unique `anfrageZeitpunkt`
// (id de la Schicht, puis le libellé lu « JJ.MM.AA », puis createdAt).
const tagDer = (a) => {
  const z = anfrageZeitpunkt(a);
  const d = z ? new Date(z) : null;
  return !d || isNaN(d) ? "" : berlinTag(d);
};

function fahrzeugDer(a, fahrzeuge) {
  const id = a && a.fahrzeugId;
  const fz = id ? (fahrzeuge || []).find((f) => f && (f.id === id || f.uuid === id)) : null;
  if (fz) return { schluessel: fz.id, wort: fz.kennzeichen || fz.name || fz.id };
  if (id) return { schluessel: String(id), wort: String(id) };
  return { schluessel: "ohne", wort: "ohne Fahrzeug" };
}

const literDer = (a) => {
  const l = a && a.beleg && a.beleg.liter != null ? +a.beleg.liter : (a && a.liter != null ? +a.liter : NaN);
  return Number.isFinite(l) && l > 0 ? l : null;
};

const belegFehlt = (a) => {
  const b = a && a.beleg;
  return !(b && b.status && b.status !== "fehlt" && b.belegBetrag != null);
};

/** Une depense lue pour le livre. */
export function buchPosten(a, { weeks = [], klassen = {}, fahrzeuge = [] } = {}) {
  const datumIso = tagDer(a);
  const fz = fahrzeugDer(a, fahrzeuge);
  return {
    id: a.id, datumIso, monat: datumIso.slice(0, 7), weekTag: wocheDerAusgabe(a, weeks),
    maId: a.maId || "", name: clean(a.name || a.maName) || a.maId || "—",
    baustelle: clean(a.schichtInfo && a.schichtInfo.baustelle) || (a.besonderheit ? "ohne Baustelle" : "—"),
    fahrzeug: fz.schluessel, fahrzeugWort: fz.wort,
    typ: ausgabeTyp(a, klassen), motiv: a.motiv || "", grund: clean(a.besonderheitGrund),
    betrag: r2(betragDerAnfrage(a)), km: a.kmBerechnet != null && +a.kmBerechnet > 0 ? +a.kmBerechnet : null,
    liter: literDer(a), belegFehlt: !!a.transaktion && belegFehlt(a), ausgezahlt: !!a.transaktion,
  };
}

function gruppieren(posten, schl, wort = schl) {
  const m = new Map();
  for (const p of posten) {
    const k = schl(p) || "—";
    if (!m.has(k)) m.set(k, { schluessel: k, wort: wort(p) || k, anzahl: 0, betrag: 0, km: 0, liter: 0 });
    const g = m.get(k);
    g.anzahl += 1; g.betrag = r2(g.betrag + p.betrag);
    if (p.km) g.km = r1(g.km + p.km);
    if (p.liter) g.liter = r2(g.liter + p.liter);
  }
  return [...m.values()].sort((a, b) => b.betrag - a.betrag || String(a.wort).localeCompare(String(b.wort), "de"));
}

/** Les doublons probables : meme personne, meme jour, meme montant. */
function doppelte(posten) {
  const m = new Map();
  for (const p of posten) {
    const k = `${p.maId || p.name}|${p.datumIso}|${p.betrag}`;
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(p);
  }
  return [...m.values()].filter((g) => g.length > 1 && g[0].betrag > 0);
}

/**
 * LE LIVRE DE LA PERIODE.
 * @param {object} p
 *  anfragen, weeks, klassen, begruendungen, fahrzeuge ;
 *  prognosen : { [weekTag] : sortie de `wochenPrognose` } (les semaines sans
 *    prevision n ont pas de ligne Soll) ;
 *  toleranzProzent ; von / bis : jours ISO inclus (vide = sans borne).
 */
export function kraftstoffBuchhaltung({ anfragen = [], weeks = [], klassen = {}, begruendungen = {}, fahrzeuge = [],
  prognosen = {}, toleranzProzent = VERBRAUCH_SCHWELLE_STANDARD, von = "", bis = "", top = 5 } = {}) {
  const posten = (anfragen || []).filter((a) => a && istGenehmigt(a.status))
    .map((a) => buchPosten(a, { weeks, klassen, fahrzeuge }))
    .filter((p) => (!von || (p.datumIso && p.datumIso >= von)) && (!bis || (p.datumIso && p.datumIso <= bis)))
    .sort((a, b) => a.datumIso.localeCompare(b.datumIso) || String(a.id).localeCompare(String(b.id)));
  const summe = { anzahl: posten.length, betrag: r2(posten.reduce((s, p) => s + p.betrag, 0)) };
  const jeWocheRoh = gruppieren(posten, (p) => p.weekTag || "ohne Woche");
  const jeMonat = gruppieren(posten, (p) => p.monat || "—").sort((a, b) => a.schluessel.localeCompare(b.schluessel));
  const jeMa = gruppieren(posten, (p) => p.maId || "n:" + p.name.toLowerCase(), (p) => p.name);
  const jeBaustelle = gruppieren(posten, (p) => p.baustelle.toLowerCase(), (p) => p.baustelle);
  const jeTyp = gruppieren(posten, (p) => p.typ, (p) => AUSGABE_TYP_WORT[p.typ]);
  const jeFahrzeug = gruppieren(posten, (p) => p.fahrzeug, (p) => p.fahrzeugWort).map((g) => ({
    ...g,
    eurProKm: g.km > 0 ? r2(g.betrag / g.km) : null,
    l100: g.km > 0 && g.liter > 0 ? r1((g.liter / g.km) * 100) : null,
  }));

  // Les semaines : prevision + tolerance, reel, ecart, Begruendung, statut.
  const wochenTags = [...new Set([...posten.map((p) => p.weekTag).filter(Boolean),
    ...Object.keys(prognosen || {})])];
  const ordnung = new Map((weeks || []).map((w) => [w.tag, String(w.monday || "")]));
  wochenTags.sort((a, b) => (ordnung.get(a) || a).localeCompare(ordnung.get(b) || b));
  const ids = new Set(posten.map((p) => p.id));
  const imZeitraum = (anfragen || []).filter((a) => a && ids.has(a.id));
  const wochen = wochenTags.map((tag) => {
    const prognose = (prognosen || {})[tag] || { weekTag: tag, summe: { eur: 0, anzahl: 0, offen: 0, vollstaendig: true } };
    const si = wochenSollIst({ prognose, weeks, anfragen: imZeitraum,
      klassen, toleranzProzent, begruendung: (begruendungen || {})[tag] || null });
    const zeile = { ...si, mitPrognose: !!(prognosen || {})[tag] };
    delete zeile.posten;
    return zeile;
  });

  // Tendance : la semaine contre la precedente (total reel).
  const trend = wochen.map((w, i) => {
    const vor = i > 0 ? wochen[i - 1].ist.gesamt : null;
    return { weekTag: w.weekTag, gesamt: w.ist.gesamt, delta: vor == null ? null : r2(w.ist.gesamt - vor),
      deltaPz: vor > 0 ? r1(((w.ist.gesamt - vor) / vor) * 100) : null };
  });
  const groesste = [...posten].sort((a, b) => b.betrag - a.betrag).slice(0, Math.max(0, top));
  const anomalien = {
    ueberToleranz: wochen.filter((w) => w.ueberToleranz).map((w) => ({ weekTag: w.weekTag, status: w.status, abweichungEur: w.abweichungEur, abweichungPz: w.abweichungPz })),
    offen: wochen.filter((w) => w.status === "offen").map((w) => w.weekTag),
    doppelt: doppelte(posten).map((g) => g.map((p) => p.id)),
    ohneBeleg: posten.filter((p) => p.belegFehlt).map((p) => p.id),
    nichtZugeordnet: posten.filter((p) => p.typ === "nicht_zugeordnet").map((p) => p.id),
  };
  return { von, bis, summe, posten, jeWoche: jeWocheRoh, jeMonat, jeMa, jeBaustelle, jeFahrzeug, jeTyp,
    wochen, analyse: { trend, groesste, anomalien } };
}

// ------------------------------------------------------------
//  L EXPORT CSV (separateur « ; », decimales a virgule — Excel allemand).
// ------------------------------------------------------------
/** Le mot de l'écran, aussi dans le fichier (A6 23.12 : le CSV sortait « im_rahmen », « nicht_berechnet »). */
export const WOCHE_STATUS_WORT = Object.freeze({ im_rahmen: "im Rahmen", offen: "offen", erklaert: "erklärt", ohne_prognose: "ohne Prognose", nicht_berechnet: "Prognose nicht berechnet" });
const zelle = (v) => {
  if (v == null) return "";
  return typeof v === "number" ? String(v).replace(".", ",") : csvFeld(v);   // A6 23.12 : LE csvFeld de la maison (un « Grund » qui commence par « = » n'est pas une formule)
};
const zeileCsv = (xs) => xs.map(zelle).join(";");

export const CSV_KOPF = Object.freeze(["Datum", "KW", "Monat", "Mitarbeiter", "Baustelle", "Fahrzeug", "Typ",
  "Grund", "Betrag EUR", "km", "Liter", "Tankbeleg fehlt", "Anfrage"]);

/** Le CSV de la periode : les depenses, puis les semaines (Soll/Ist). */
export function buchhaltungCsv(buch) {
  const z = [zeileCsv(CSV_KOPF)];
  for (const p of (buch && buch.posten) || []) {
    z.push(zeileCsv([p.datumIso, p.weekTag || "", p.monat, p.name, p.baustelle, p.fahrzeugWort, AUSGABE_TYP_WORT[p.typ],
      p.grund, p.betrag, p.km, p.liter, p.belegFehlt ? "ja" : "", p.id]));
  }
  z.push("");
  z.push(zeileCsv(["KW", "Prognose EUR", "Toleranz %", "Grenze EUR", "Ist laut Plan EUR", "Ist punktuell EUR",
    "Ist nicht zugeordnet EUR", "Abweichung EUR", "Abweichung %", "Status", "Begründung", "Begründet von", "Begründet am"]));
  for (const w of (buch && buch.wochen) || []) {
    const b = w.begruendung || {};
    const offen = w.nichtBerechnet || w.mitPrognose === false;   // A6 23.12 : comme l'écran (« — ») : une prévision non calculée n'est pas 0 €
    z.push(zeileCsv([w.weekTag, offen ? "" : w.soll, w.toleranzProzent, offen ? "" : w.grenze, w.ist.plan, w.ist.punktuell, w.ist.nicht_zugeordnet,
      w.nichtBerechnet ? "" : w.abweichungEur, w.nichtBerechnet ? "" : w.abweichungPz, WOCHE_STATUS_WORT[w.status] || w.status, b.text || "", b.von || "", b.am || ""]));
  }
  return z.join("\r\n") + "\r\n";
}
