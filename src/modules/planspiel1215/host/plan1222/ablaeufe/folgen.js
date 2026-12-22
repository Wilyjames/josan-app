// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — WAS DARAUS FOLGT : les trajets de la propagation (concept §12, recette M.3). PUR.
//  Le calcul n'est pas ici : src/modules/v2/propagation rend UN dossier par incident (causes, Schichten touchées, heures une seule
//  fois, profils qui réagissent). Ici : d'où part le trait (la gare ou la condition de l'incident), vers quels bâtiments il va,
//  et les phrases. Lohn : jamais. Santé : le titre neutre du catalogue, jamais un motif.
// ============================================================
import { ereignisDef } from "../../../../v2/propagation/ereignisse.js";
import { berlinTeile } from "../../../../v2/kern/zeit.js";
import { TRAEGER_TEXT } from "../../../lesen/innen/ablauf.js";
import { datumText } from "./worte.js";
import { zahlText } from "./vergleich.js";

/** L'endroit de la ville où l'incident arrive ; type inconnu → la tour. */
export const ORT_VON = Object.freeze({
  anfrage: "g1", auftrag_geaendert: "g1", lv_knapp: "g1", nicht_verfuegbar: "g2", schicht_verschoben: "g2", schicht_ende: "g4", baustellenende: "g4", terrain_alarm: "g4",
  ln_abgelehnt: "g5", rechnung: "g7", fahrer_fehlt: "bed.fahrt", panne: "bed.fahrzeug", material_fehlt: "bed.material", unterkunft_weg: "bed.unterkunft",
  nachweis_ablauf: "bed.person_regel", aufnahme: "bed.person_regel", verantwortlich_fehlt: "prof.teamleiter",
});
export const PRUEFEN_TEXT = Object.freeze({
  projekt: "Projekt", lot: "Los", bedarf: "Bedarf", funktionen: "Funktionen", fahrt: "Fahrt", material: "Material", unterkunft: "Unterkunft", lv: "LV", versionen: "Versionen", posten: "Posten",
  nachbar_einsaetze: "Einsätze davor und danach", mengen: "Mengen", daten: "Termine", fahrgemeinschaft: "Fahrgemeinschaft", bett: "Bett", bestaetigungen: "Bestätigungen", dokumente: "Dokumente",
  identitaet: "Schicht dieselbe", teilnehmer: "Teilnehmer", bestaetigung: "Bestätigung", fahrer: "Fahrer", ln: "Leistungsnachweis", mitfahrer: "Mitfahrer", rueckfahrt: "Rückfahrt", transfer: "Transfer",
  fahrzeugkonflikt: "Fahrzeug doppelt belegt", einsaetze_bis_rueckkehr: "Einsätze bis zur Rückkehr", ersatzfahrzeuge: "Ersatzfahrzeuge", miete: "Miete", bestand: "Bestand", reserviert: "Reserviert", versand: "Versand",
  andere_baustellen: "Andere Baustellen", naechte: "Nächte", bewohner: "Bewohner", ersatzfahrt: "Ersatzfahrt", stornobedingungen: "Stornobedingungen", ungueltig_ab: "Ungültig ab", betroffene_schichten: "Betroffene Schichten",
  erneuerung: "Erneuerung", ersatz: "Ersatz", akte: "Akte", konto: "Konto", rolle: "Rolle", ausruestung: "Ausrüstung", zugang: "Zugang", unterweisung: "Unterweisung", plan: "Plan", feststellung: "Feststellung",
  meldungen: "Meldungen", zeiterfassung: "Zeiterfassung", nachweis: "Nachweis", schicht_version: "Fassung der Schicht", korrektur: "Korrektur", unterschrift: "Unterschrift", kalender: "Kalender", nachweise: "Nachweise",
  verbrauch: "Verbrauch", prognose: "Prognose", nachtrag: "Nachtrag", referenzen: "Referenzen", schichten: "Schichten", gutschrift: "Gutschrift", zahlungseingang: "Zahlungseingang", rueckgaben: "Rückgaben",
  fahrzeuge: "Fahrzeuge", belege: "Belege", restmengen: "Restmengen", vorrangweg: "Vorrangweg", berechtigte_empfaenger: "Berechtigte Empfänger", nachverfolgung: "Nachverfolgung", vertreter: "Vertretung",
  akten: "Akten", rechte: "Rechte", fristen: "Fristen", last: "Auslastung",
});
const LEITUNG = new Set(["chefin", "master", "teamleiter"]);
const stundenText = (h) => (h == null ? null : `${zahlText(h)} Std.`);
const wann = (min) => { if (!Number.isInteger(min)) return null; const t = berlinTeile(min); return `${datumText(t.tag)}, ${t.uhr} Uhr`; };

/**
 * @param roh  { dossiers, baustelle, minutenJe?: { [engagementId]: minutes }, simuliert? } (v2Signale ou dossiersBilden) ; null = pas lu
 * @param o    { profil, mitBaustelle, hatOrt }
 * → null | { gruppen: [{ typ, titel, ort, anzahl, schichten, stunden, profile[], pruefen[], abschluss, simuliert, dossiers[] }], schichten }
 *   minutenJe = la durée de chaque Schicht de la fenêtre lue. La propagation suit une personne à travers TOUTES ses semaines, même passées :
 *   seules les Schichten de cette fenêtre comptent, chacune une seule fois ; un jour de Büro n'est pas une Schicht. Sans minutenJe, le moteur
 *   ne donne que le temps d'horloge du dossier (créneaux réunis) : repris seulement pour une Schicht unique, sinon null.
 */
export function folgenAus(roh, { profil = null, mitBaustelle = false, hatOrt = () => true } = {}) {
  if (!roh || !Array.isArray(roh.dossiers)) return null;
  const dauer = roh.minutenJe ? new Map(Object.entries(roh.minutenJe).filter((x) => x[1] > 0)) : null;
  const summe = (ids) => { const l = [...new Set(ids)]; return l.length ? l.reduce((n, id) => n + dauer.get(id), 0) / 60 : null; };
  const je = new Map(), alle = LEITUNG.has(profil), namen = roh.baustelle || {};
  for (const d of roh.dossiers) {
    const def = d && d.ursachen && d.ursachen[0] ? ereignisDef(d.ursachen[0].typ) : null;
    if (!def || (d.geld && !alle)) continue;
    const wer = (d.reagieren || []).filter((p) => p !== "lohn");
    if (!alle && !wer.includes(profil)) continue;   // chacun voit ce qui lui est adressé ; la Leitung voit tout
    if (!je.has(def.id)) je.set(def.id, { typ: def.id, titel: def.titel, ort: hatOrt(ORT_VON[def.id]) ? ORT_VON[def.id] : "zw.tuerme", pruefen: def.pruefen.map((x) => PRUEFEN_TEXT[x]).filter(Boolean), abschluss: def.abschluss, simuliert: roh.simuliert === true, prof: new Set(), dossiers: [] });
    const g = je.get(def.id); wer.forEach((p) => g.prof.add(p));
    const e = (d.engagements || []).filter((x) => !dauer || dauer.has(x)), std = dauer ? summe(e) : e.length === 1 && d.minuten > 0 ? d.minuten / 60 : null;
    const stellen = mitBaustelle ? [...new Set(e.map((x) => namen[x] && namen[x].baustelle).filter((x) => x && x !== "—"))] : [];
    g.dossiers.push({ id: d.id, name: stellen.length ? stellen.slice(0, 2).join(", ") + (stellen.length > 2 ? ` und ${stellen.length - 2} weitere` : "") : def.titel, engagements: e, stunden: std, stundenText: stundenText(std), frist: Number.isInteger(d.frist) ? d.frist : null, fristText: wann(d.frist) });
  }
  const gruppen = [...je.values()].map(({ prof, ...g }) => {
    const e = g.dossiers.flatMap((d) => d.engagements), einmal = new Set(e).size === e.length, mit = g.dossiers.filter((d) => d.stunden != null);
    const stunden = dauer ? summe(e) : mit.length === g.dossiers.length && einmal ? mit.reduce((n, d) => n + d.stunden, 0) : null;
    return { ...g, anzahl: g.dossiers.length, schichten: new Set(e).size, stunden, stundenText: stundenText(stunden),
      profile: [...prof].map((p) => ({ id: p, name: TRAEGER_TEXT[p] || p, ort: hatOrt(`prof.${p}`) ? `prof.${p}` : null })),
      dossiers: g.dossiers.sort((a, b) => (a.frist ?? Infinity) - (b.frist ?? Infinity) || (b.stunden || 0) - (a.stunden || 0) || a.id.localeCompare(b.id)) };
  }).sort((a, b) => (b.stunden || 0) - (a.stunden || 0) || b.anzahl - a.anzahl || a.titel.localeCompare(b.titel, "de"));
  return { gruppen, anzahl: gruppen.reduce((n, g) => n + g.anzahl, 0), schichten: new Set(gruppen.flatMap((g) => g.dossiers.flatMap((d) => d.engagements))).size };
}

/** Les traits de la carte pour un incident (forme de PL.karte.bezuege) ; la source ne pointe jamais sur elle-même. */
export const trajekte = (g) => (g ? g.profile.filter((p) => p.ort && p.ort !== g.ort).map((p, i) => ({ von: g.ort, nach: p.ort, art: "stoerung", text: i === 0 && g.stundenText ? g.stundenText : "" })) : []);

/** Les incidents arrivés depuis la lecture d'avant (jamais à la première). */
export function neueFolgen(alt, neu) {
  if (!alt || !neu) return [];
  const da = new Set(alt.gruppen.flatMap((g) => g.dossiers.map((d) => d.id)));
  return neu.gruppen.filter((g) => !g.simuliert && g.dossiers.some((d) => !da.has(d.id)));
}
