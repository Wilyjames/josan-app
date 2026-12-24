// ============================================================
//  PLAN 1222 · HAND — LA SIGNATURE (concept Planspiel §6 « Übernehmen », §8 raccordement n° 5 « une seule main », §12).
//  Une AKTION est ce que la simulation a joué ET ce que la main exécute : le même objet, jamais une traduction.
//
//    AKTION   = { id?, art, objekt?: { typ, id, name? }, werte: {…}, basis?: {…} }
//      id     : libre, unique dans la liste (sinon la main numérote a1, a2, …).
//      art    : une clé de ART (ci-dessous). Inconnue → l'action est montrée « kennt die App nicht », jamais devinée.
//      werte  : les champs de WERTE[art] ; il en manque un → « Angabe fehlt », rien ne part.
//      basis  : ce que la simulation a LU (mêmes champs que `lage` d'un pas). Absente : la main ne peut pas comparer,
//               elle le dit et exige un nouveau regard (`basisFehlt`).
//
//    import { handAn, handPlan, handAusfuehren, handZurueck, handFuer } from "../hand/index.js";
//    import HandUebernehmen from "../hand/HandUebernehmen.jsx";      // la carte complète : liste → Ja → résultat → Rückgängig
//    import HandGesten from "../hand/HandGesten.jsx";                // les gestes d'un objet (fiche de la carte, intérieurs)
//
//    <HandUebernehmen aktionen={[AKTION…]} titel? simuliertAm={ISO} erwartetStunden?={heures gagnées selon la simulation} onNeuRechnen={() => …} onFertig={(ERGEBNIS) => …} onZu? />
//    <HandGesten objekt={{ typ, id, name?, …champs connus }} onFertig? />
//        ( weg? = { titel, grund } : der gewählte Weg und sein Grund, im Verlauf gemerkt )
//
//    await handPlan(aktionen, { simuliertAm })  → PLAN     (lit seulement ; n'écrit rien)
//    await handAusfuehren(PLAN, { ja: true })   → ERGEBNIS (relit d'abord ; un pas dont l'état a changé ne part pas)
//    await handZurueck(ERGEBNIS, { nur: [id] }) → ERGEBNIS (dernier pas d'abord)
//
//    PLAN     = { id, simuliertAm, gelesenAm, schritte: [PAS], bereit, offen, veraltet, darfStarten }
//    PAS      = { id, art, aktion, titel, satz, betroffen: [texte], zurueck: { moeglich, satz }, stand, grund, lage, schirm }
//    ERGEBNIS = { id, planId, stand: "ganz"|"teilweise"|"nichts"|"zurueck", satz, schritte: [{ …PAS, stand, grund, ergebnis }] }
//  La fiche de la scène (place « fiche ») montre déjà HandGesten pour k.wahlObjekt ({ typ, id, … }) ou k.wahl (« fahrzeug:<id> », « prof.<key> »).
//  Aucun import ici : ce fichier est pur.
// ============================================================

/** La clé commune du plan 1222 (AUS : rien de hand/ n'est monté ni chargé). */
export const PLAN_KONZEPT_SCHALTER = "planspiel:plan_konzept_1222";

/** Les actions que la main connaît. */
export const ART = Object.freeze({
  ersatz: "plan.ersatz", besetzen: "plan.besetzen", weitergeben: "ablauf.weitergeben", ketteSchritt: "kette.schritt", ketteAbbrechen: "kette.abbrechen", planSenden: "plan.senden", bestaetigen: "schicht.bestaetigen",
  fahrzeug: "fahrzeug.zuordnen", mitfahren: "fahrt.mitfahren", aussteigen: "fahrt.aussteigen", fahrer: "fahrt.fahrer",
  belegen: "unterkunft.belegen", belegungAendern: "unterkunft.aendern", ausziehen: "unterkunft.ausziehen",
  nachtragErfassen: "nachtrag.erfassen", nachtragStatus: "nachtrag.status",
  antrag: "antrag.entscheiden", lnAnfordern: "ln.anfordern", material: "material.ausgeben", aufgabe: "aufgabe.zuweisen",
  vertretung: "regler.vertretung", soll: "regler.soll", frist: "regler.frist", selbst: "regler.selbst", autonomie: "regler.autonomie", netz: "regler.netz",
  lexoffice: "rechnung.lexoffice",
});

/** L'état d'un pas AVANT (plan) et APRÈS (exécution). */
export const STAND = Object.freeze({
  bereit: "bereit", veraltet: "veraltet", ohneRecht: "ohne_recht", fehlt: "angabe_fehlt", schirm: "nur_bildschirm",
  nichtGelesen: "nicht_gelesen", gesperrt: "gesperrt", unbekannt: "unbekannt",
  laeuft: "laeuft", erledigt: "erledigt", teil: "zum_teil", wartet: "wartet", unklar: "nicht_bestaetigt", fehler: "fehler", ausgelassen: "ausgelassen", zurueck: "zurueckgenommen",
});

/** Les champs de `werte` par action (« ? » : facultatif). weekTag = week.tag (« 21.12-27.12.26 ») ; block, tag (0–6) et pi = la case du Wochenplan. */
export const WERTE = Object.freeze({
  "plan.ersatz": "weekTag block tag pi abwesender ersatz ersatzMaId?",
  "plan.besetzen": "weekTag block tag pi name maId? statt? neueZeile?",      // `neueZeile` (24.12) = die Funktion eines Platzes, dessen Zeile gerade gelöscht wurde : sie kommt mit dem Ja zurück ; Zelle frei, oder `statt` = die Person, die raus geht ; keine gemeldete Abwesenheit nötig
  "ablauf.weitergeben": "ketteId nr",                            // nr = der Schritt, der « wartet » oder den ich gerade trage
  "kette.schritt": "ketteId schritt", "kette.abbrechen": "ketteId grund",   // schritt = der Code (« bestaetigung_anfordern ») ; ein Ja gilt nur für diesen Schritt
  "plan.senden": "weekTag",
  "schicht.bestaetigen": "weekTag block tag pi name grund quelle",
  "fahrzeug.zuordnen": "fahrzeugId mitarbeiterId? mitarbeiterName? grund?",
  "fahrt.mitfahren": "fahrtId maId name", "fahrt.aussteigen": "fahrtId maId name", "fahrt.fahrer": "fahrtId fahrerId fahrerName grund",
  "unterkunft.belegen": "unterkunftId maId name von bis? bett?",
  "unterkunft.aendern": "unterkunftId belegungId von? bis? bett?",
  "unterkunft.ausziehen": "unterkunftId belegungId bis",
  "nachtrag.erfassen": "projektId betreff begruendung typ? menge? einheit? betrag? nrKunde?",
  "nachtrag.status": "nachtragId status notiz? rechnungNr?",
  "antrag.entscheiden": "antragId status notiz?",
  "ln.anfordern": "weekTag block",
  "material.ausgeben": "artikelId menge baustelle empfaenger empfaengerId",
  "aufgabe.zuweisen": "besitzerRolle titel deadline beschreibung? prioritaet?",
  "regler.vertretung": "profil vertretung?", "regler.soll": "key wert", "regler.frist": "key wert", "regler.selbst": "key wert",
  "regler.autonomie": "key wert", "regler.netz": "",
  "rechnung.lexoffice": "rechnungId?",
});
export const pflichtVon = (art) => String(WERTE[art] || "").split(" ").filter((x) => x && !x.endsWith("?"));
