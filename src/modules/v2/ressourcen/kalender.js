// ============================================================
//  V2 · R-C AJOUT (C2-RESSOURCES, 19.12.2026) · kalender.js — CE QUI MANQUAIT À 7.8 « MÊME CALENDRIER ».
//  Concept 7.8 (tableau Hébergement / Stock / Matériel individualisé / Mobilité, et « Éviter le double retrait »).
//  N'enlève et ne change RIEN aux moteurs existants (fahrzeug.js, betten.js, material.js, modell/ressourcen.js,
//  resilienz/mobilitaet.js) : ce fichier ajoute seulement
//   1. mitfahrtPruefen      — une place libre sans trajet possible reste inutilisable ; places des passagers restés à bord ;
//   2. zusammensetzung… — l'empreinte d'un équipage : une modification de l'équipe l'invalide (nouvelle vérification) ;
//   3. verbrauchAbgleichen  — éviter le double retrait : remplacer le provisoire de la variante précédente, une
//                             réservation réelle rapprochée devient la preuve de sa ligne, l'ambigu demande un Abgleich ;
//   4. korrekturAnwenden    — une erreur de saisie confirmée est corrigée SUR LA COPIE, la justification est gardée.
//  Valeurs par défaut (fiche docs/schalter/concept-v2-ressourcen-1219.md) :
//   · PUFFER_MIN = 0 : le concept (7.8 Mobilité) exige l'arrivée avant la prise de poste, sans marge chiffrée ;
//   · NACHLAUF_MIN = 60 : retour + contrôle + transfert, même valeur que resilienz/modell.js (R08).
//  Textes allemands, jamais « h », jamais un faux 0. Aucun nom : des identifiants. PUR : importe seulement le kern.
// ============================================================
import { istSegment, ueberlappt, stundenText } from "../kern/zeit.js"; import { fnv64 } from "../kern/verdikt.js"; import { ZUSTAENDE } from "../kern/vertrag.js";   // direkt, nicht über das Barrel : App.jsx erreicht diese Datei beim Start (perf/ma-weg-direkt)

const [BEREIT, ZU_BESTAETIGEN, NICHT_MOEGLICH] = ZUSTAENDE;
const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (x) => (Array.isArray(x) ? x : []);
const ganz = (n) => Number.isInteger(n) && n >= 0;
const istObjekt = (o) => !!o && typeof o === "object" && !Array.isArray(o);

export const PUFFER_MIN = 0;
export const NACHLAUF_MIN = 60;

// ------------------------------------------------------------
//  1. Mobilité : conducteur admissible + véhicule + sièges + trajet (aller, prise de poste, retour)
// ------------------------------------------------------------
/**
 * @param o.fahrzeug   { id, sitze }                       sitze compte le conducteur ; absent → « nicht gemessen »
 * @param o.fahrer     { id, zulaessig: true|false|null }  null = permis non lu
 * @param o.mitfahrer  [id]                                les passagers à transporter (sans le conducteur)
 * @param o.anBord     [id]                                passagers d'un trajet précédent qui RESTENT à bord
 * @param o.fahrt      { abfahrt, ankunft, dienstBeginn, dienstEnde, rueckkehr } en minutes epoch ; null = aucun trajet
 * @param o.pufferMin  marge exigée entre arrivée et prise de poste (défaut PUFFER_MIN)
 * @returns { zustand, freiePlaetze, nutzbarePlaetze, mitgenommen: [id], bleiben: [id], gruende: [text] }
 */
export function mitfahrtPruefen({ fahrzeug = null, fahrer = null, mitfahrer = [], anBord = [], fahrt = null, pufferMin = PUFFER_MIN } = {}) {
  const gruende = [];
  const passagiere = [...new Set(liste(mitfahrer).map(txt).filter(Boolean))];
  const bord = [...new Set(liste(anBord).map(txt).filter(Boolean))].filter((p) => !passagiere.includes(p));
  const sitze = fahrzeug && ganz(fahrzeug.sitze) ? fahrzeug.sitze : null;
  const freiePlaetze = sitze == null ? null : Math.max(0, sitze - 1 - bord.length);
  if (sitze == null) gruende.push("Plätze nicht gemessen");
  else if (bord.length) gruende.push(`${bord.length} Mitfahrende bleiben an Bord: ${freiePlaetze} Plätze frei`);
  // le trajet : sans trajet possible, aucune place n'est utilisable (7.8)
  let fahrtOk = null;
  const puffer = ganz(pufferMin) ? pufferMin : 0;   // C2-RELECTURE : la même marge pour le contrôle et pour le texte
  if (!istObjekt(fahrt) || !Number.isInteger(fahrt.abfahrt) || !Number.isInteger(fahrt.ankunft) || !Number.isInteger(fahrt.dienstBeginn)) {
    gruende.push("Keine mögliche Fahrt: freie Plätze bleiben unbrauchbar"); fahrtOk = false;
  } else if (fahrt.ankunft < fahrt.abfahrt) {
    gruende.push("Fahrt unstimmig: Ankunft vor Abfahrt"); fahrtOk = false;
  } else if (fahrt.ankunft + puffer > fahrt.dienstBeginn) {
    gruende.push(`Ankunft ${stundenText(fahrt.ankunft + puffer - fahrt.dienstBeginn)} nach Dienstbeginn: Plätze unbrauchbar`); fahrtOk = false;
  } else if (Number.isInteger(fahrt.dienstEnde) && Number.isInteger(fahrt.rueckkehr) && fahrt.rueckkehr < fahrt.dienstEnde) {
    gruende.push("Rückfahrt vor Dienstende geplant: Rückweg nicht gesichert"); fahrtOk = false;
  } else if (!Number.isInteger(fahrt.rueckkehr)) { gruende.push("Rückfahrt nicht gelesen"); fahrtOk = null; }
  else fahrtOk = true;
  const ohneFahrer = !fahrer || !txt(fahrer.id) || fahrer.zulaessig === false;   // C2-RELECTURE : sans conducteur, personne ne part
  const nutzbarePlaetze = fahrtOk === false || ohneFahrer ? 0 : freiePlaetze;
  const mitgenommen = nutzbarePlaetze == null ? [] : passagiere.slice(0, nutzbarePlaetze);
  const bleiben = passagiere.filter((p) => !mitgenommen.includes(p));
  // le conducteur : sans conducteur admissible, personne ne part (7.4, R09)
  let zustand;
  if (ohneFahrer) { gruende.push("Kein zulässiger Fahrer: die ganze Fahrgemeinschaft ist betroffen"); zustand = NICHT_MOEGLICH; }
  else if (fahrtOk === false) zustand = NICHT_MOEGLICH;
  else if (fahrer.zulaessig !== true) { gruende.push("Führerschein nicht gelesen"); zustand = ZU_BESTAETIGEN; }
  else if (sitze == null || fahrtOk == null) zustand = ZU_BESTAETIGEN;
  else if (bleiben.length) { gruende.push(`${bleiben.length} Mitfahrende ohne Platz`); zustand = NICHT_MOEGLICH; }
  else zustand = BEREIT;
  return { zustand, freiePlaetze, nutzbarePlaetze, mitgenommen, bleiben, gruende, kopie: true };
}

// ------------------------------------------------------------
//  2. L'empreinte d'un équipage : changer l'équipe invalide la composition (7.8 Mobilité)
// ------------------------------------------------------------
export function zusammensetzungStand({ fahrzeugId = null, fahrerId = null, mitfahrer = [], segment = null } = {}) {
  const teile = [txt(fahrzeugId), txt(fahrerId), [...new Set(liste(mitfahrer).map(txt).filter(Boolean))].sort(), istSegment(segment) ? [segment.von, segment.bis] : null];
  return { id: fnv64(JSON.stringify(teile)), fahrzeugId: txt(fahrzeugId) || null, fahrerId: txt(fahrerId) || null, mitfahrer: teile[2] };
}

/** La composition retenue vaut-elle encore pour l'équipe courante ? Sinon : nouvelle vérification, et ce qui a changé. */
export function zusammensetzungGueltig(alt, jetzt) {
  if (!alt || !alt.id) return { gueltig: false, geaendert: ["stand"], text: "Keine Zusammensetzung gespeichert: neu prüfen." };
  const neu = zusammensetzungStand(jetzt);
  if (neu.id === alt.id) return { gueltig: true, geaendert: [], text: "Fahrgemeinschaft unverändert." };
  const geaendert = [];
  if (neu.fahrzeugId !== alt.fahrzeugId) geaendert.push("Fahrzeug");
  if (neu.fahrerId !== alt.fahrerId) geaendert.push("Fahrer");
  if (JSON.stringify(neu.mitfahrer) !== JSON.stringify(alt.mitfahrer)) geaendert.push("Team");
  if (!geaendert.length) geaendert.push("Zeitfenster");
  return { gueltig: false, geaendert, text: `Fahrgemeinschaft neu prüfen: geändert ${geaendert.join(", ")}.` };
}

// ------------------------------------------------------------
//  3. Éviter le double retrait (7.8)
// ------------------------------------------------------------
/**
 * @param o.provisorisch [{ zeileId, variante, ressourceId, engagementId, segment, menge }]  consommations simulées
 * @param o.variante     la variante COURANTE : les lignes provisoires d'une autre variante sont remplacées (retirées)
 * @param o.echt         [{ buchungId, ressourceId, engagementId, segment, menge }]          réservations réelles
 * @returns { verbrauch: [{ quelle: "echt"|"provisorisch", id, ressourceId, engagementId, segment, menge, beleg }],
 *            ersetzt: [zeileId], belegt: [{ zeileId, buchungId }], abgleich: [{ buchungId, kandidaten: [zeileId] }],
 *            jeRessource: { [ressourceId]: menge max simultanée }, zustand, gruende }
 */
export function verbrauchAbgleichen({ provisorisch = [], variante = null, echt = [] } = {}) {
  const gruende = [];
  const prov = liste(provisorisch).filter((z) => istObjekt(z) && txt(z.zeileId) && istSegment(z.segment));
  const ersetzt = prov.filter((z) => txt(z.variante) !== txt(variante)).map((z) => txt(z.zeileId));
  const aktiv = prov.filter((z) => txt(z.variante) === txt(variante));
  if (ersetzt.length) gruende.push(`${ersetzt.length} vorläufige Zeilen der vorigen Variante ersetzt`);
  const belegt = [], abgleich = [], verbrauch = [];
  const vergeben = new Set();
  const echtListe = [];
  const gesehen = new Set();
  for (const b of liste(echt)) {
    if (!istObjekt(b) || !txt(b.buchungId) || !istSegment(b.segment)) continue;
    if (gesehen.has(txt(b.buchungId))) continue; // même réservation transmise deux fois : une seule
    gesehen.add(txt(b.buchungId)); echtListe.push(b);
  }
  echtListe.sort((a, b) => (txt(a.buchungId) < txt(b.buchungId) ? -1 : 1));
  for (const b of echtListe) {
    const kandidaten = aktiv.filter((z) => !vergeben.has(txt(z.zeileId)) && txt(z.ressourceId) === txt(b.ressourceId)
      && txt(z.engagementId) === txt(b.engagementId) && ueberlappt(z.segment, b.segment));
    if (kandidaten.length === 1) {
      vergeben.add(txt(kandidaten[0].zeileId));
      belegt.push({ zeileId: txt(kandidaten[0].zeileId), buchungId: txt(b.buchungId) });
    } else if (kandidaten.length > 1) {
      abgleich.push({ buchungId: txt(b.buchungId), kandidaten: kandidaten.map((z) => txt(z.zeileId)).sort() });
    }
    verbrauch.push({ quelle: "echt", id: txt(b.buchungId), ressourceId: txt(b.ressourceId), engagementId: txt(b.engagementId), segment: { ...b.segment }, menge: ganz(b.menge) && b.menge > 0 ? b.menge : 1, beleg: true });
  }
  const strittig = new Set(abgleich.flatMap((a) => a.kandidaten));
  for (const z of aktiv) {
    if (vergeben.has(txt(z.zeileId))) continue; // sa réservation réelle est sa preuve : pas de deuxième retrait
    verbrauch.push({ quelle: "provisorisch", id: txt(z.zeileId), ressourceId: txt(z.ressourceId), engagementId: txt(z.engagementId), segment: { ...z.segment }, menge: ganz(z.menge) && z.menge > 0 ? z.menge : 1, beleg: false, abgleich: strittig.has(txt(z.zeileId)) });
  }
  if (abgleich.length) gruende.push(`Abgleich nötig: ${abgleich.length} Buchungen passen zu mehreren Zeilen (vorsichtig doppelt gezählt)`);
  // la consommation simultanée maximale par ressource (bornes des segments)
  const jeRessource = {};
  for (const r of [...new Set(verbrauch.map((v) => v.ressourceId))]) {
    const l = verbrauch.filter((v) => v.ressourceId === r);
    let max = 0;
    for (const p of [...new Set(l.map((v) => v.segment.von))]) {
      const s = l.filter((v) => v.segment.von <= p && p < v.segment.bis).reduce((a, v) => a + v.menge, 0);
      if (s > max) max = s;
    }
    jeRessource[r] = max;
  }
  return { verbrauch, ersetzt, belegt, abgleich, jeRessource, zustand: abgleich.length ? ZU_BESTAETIGEN : BEREIT, gruende, kopie: true, schreibt: false };
}

// ------------------------------------------------------------
//  4. Correction d'une erreur de saisie confirmée (7.8 Stock interchangeable)
// ------------------------------------------------------------
/**
 * @param posten   [{ zeilenId, artikel, menge, … }]   les lignes de demande (jamais modifiées)
 * @param korrektur { zeilenId, neueMenge, begruendung, bestaetigtVon (profil), am (minute) }
 * @returns { posten (copie), protokoll: [{ zeilenId, vorher, nachher, begruendung, bestaetigtVon, am }], angewendet, text }
 */
export function korrekturAnwenden(posten = [], korrektur = {}) {
  const kopie = liste(posten).map((p) => (istObjekt(p) ? { ...p } : p));
  const k = istObjekt(korrektur) ? korrektur : {};
  const fehlt = [];
  if (!txt(k.zeilenId)) fehlt.push("Zeile");
  if (!ganz(k.neueMenge)) fehlt.push("neue Menge");
  if (!txt(k.begruendung)) fehlt.push("Begründung");
  if (!txt(k.bestaetigtVon)) fehlt.push("Bestätigung");
  if (fehlt.length) return { posten: kopie, protokoll: [], angewendet: false, text: `Korrektur nicht angewendet: es fehlt ${fehlt.join(", ")}.` };
  const i = kopie.findIndex((p) => istObjekt(p) && txt(p.zeilenId) === txt(k.zeilenId));
  if (i < 0) return { posten: kopie, protokoll: [], angewendet: false, text: "Korrektur nicht angewendet: Zeile nicht gefunden." };
  const vorher = kopie[i].menge;
  kopie[i] = { ...kopie[i], menge: k.neueMenge, korrigiert: true };
  const protokoll = [{ zeilenId: txt(k.zeilenId), vorher: vorher == null ? null : vorher, nachher: k.neueMenge, begruendung: txt(k.begruendung), bestaetigtVon: txt(k.bestaetigtVon), am: Number.isInteger(k.am) ? k.am : null }];
  return { posten: kopie, protokoll, angewendet: true, kopie: true, text: `Korrektur auf der Kopie: ${vorher == null ? "nicht gelesen" : vorher} → ${k.neueMenge}, Begründung bleibt erhalten.` };
}
