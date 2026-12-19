// ============================================================
//  V2 · R-C vague 2 — §12.1 LES ÉVÉNEMENTS QUI DOIVENT TRAVERSER JOSAN, CONSTRUITS SUR LE CODE RÉEL.
//  Clé concept:v2_propagation_1216 (AUS). PUR, aucune écriture.
//
//  Source de vérité côté serveur : `zwilling_ereignis_profile` / `zwilling_ereignis_titel`
//  (supabase/migrations/20261213170000_zwilling_concept_reste.sql) et la porte `zwilling_ereignis_melden`
//  (20261213730700_n4_zwilling_ereignis_n3_material.sql:23) : les `art` acceptés et les PROFILS qui doivent réagir.
//  La santé (krankmeldung, arbeitsunfall, ausfall) ne passe jamais par cette porte : elle passe par
//  `zwilling_ausfall_melden` (zwillingZustand/laden.js:67), sans motif.
//
//  Chaque ligne du tableau 12.1 du concept reçoit son état RÉEL dans l'app :
//   · "server+emitter"      — l'`art` existe au serveur ET un écran l'émet (fichier cité) ;
//   · "server_ohne_emitter" — le serveur l'accepte (sous sa clé), aucun écran ne l'émet encore ;
//   · "befund"              — aucun événement serveur, mais un module CALCULE déjà le constat (fichier cité) ;
//   · "v2"                  — rien dans l'app : l'événement naît d'un verdict V2 (`ereignisseAusVerdikten`) ;
//  Rien n'est retiré : une ligne sans source reste dans le catalogue, avec son état.
// ============================================================

import { l2DefId } from "./l2.js";   // V2-TERRAIN L2 (18.12) : clé concept:v2_befund_l2_1218, AUS = rien ne change
import { r10DefId } from "./r10.js"; import { panneRefs } from "./panneFahrzeug1219.js";   // V2-TERRAIN R10 (18.12) : clé concept:v2_ereignisse_r10_1218, AUS = rien ne change

/** Les profils qui réagissent, recopiés de `zwilling_ereignis_profile` (branche `v_alt`, la liste sûre). */
export const SERVER_PROFILE = Object.freeze({
  krankmeldung: ["einsatzleiter", "lohn", "fahrgemeinschaft", "unterkunft"],
  planaenderung: ["unterkunft", "material", "fahrgemeinschaft", "fuhrpark", "projektmanager"],
  neuer_auftrag: ["projektmanager", "einsatzleiter", "material", "unterkunft"],
  baustellenende: ["material", "unterkunft", "lnb", "projektmanager"],
  aufnahme: ["verwaltung", "material", "qm", "lohn"],
  nachweis_ablauf: ["verwaltung", "fuhrpark", "einsatzleiter"],
  ln_abgelehnt: ["lnb", "qm", "projektmanager", "sakra"],
  arbeitsunfall: ["chefin", "fuhrpark", "verwaltung", "einsatzleiter", "qm"],
  ausfall: ["chefin", "einsatzleiter"],
  sperrpause: ["einsatzleiter", "projektmanager", "fahrgemeinschaft", "unterkunft", "lnb"],
  panne: ["fuhrpark", "einsatzleiter", "fahrgemeinschaft"],
});

/** Les `art` dont le contenu touche la santé : jamais de motif, jamais par la porte générale (serveur : 42501). */
export const GESUNDHEIT_ARTEN = Object.freeze(["krankmeldung", "arbeitsunfall", "ausfall"]);

const z = (o) => Object.freeze({ ...o, reagieren: Object.freeze([...(o.reagieren || [])]), pruefen: Object.freeze([...(o.pruefen || [])]) });

/** Le catalogue §12.1 (17 lignes du concept + `sperrpause`, rattachée au changement de commande). */
export const EREIGNISSE = Object.freeze([
  z({ id: "anfrage", konzept: "12.1 Demande commerciale", titel: "Neuer Auftrag", art: "neuer_auftrag", objektArt: "projekt",
    stand: "server+emitter", quelle: "src/modules/zwillingZustand/n3Emittenten1213.js:34 (projekte/repository.js anlegen)",
    reagieren: SERVER_PROFILE.neuer_auftrag, pruefen: ["projekt", "lot", "bedarf", "funktionen", "fahrt", "material", "unterkunft", "lv"],
    abschluss: "Angebot bedingt oder fest erklärt, oder begründete Absage mit neuem Termin" }),
  z({ id: "auftrag_geaendert", konzept: "12.1 Changement de commande", titel: "Auftrag geändert", art: "sperrpause", objektArt: "projekt",
    stand: "server_ohne_emitter", quelle: "migrations/20261213170000_zwilling_concept_reste.sql (sperrpause, Clé zwilling:concept_reste)",
    reagieren: SERVER_PROFILE.sperrpause, pruefen: ["versionen", "posten", "nachbar_einsaetze", "mengen", "daten"],
    abschluss: "Neue Version mit dem Plan abgeglichen und von den Verantwortlichen empfangen" }),
  z({ id: "nicht_verfuegbar", konzept: "12.1 Indisponibilité confirmée", titel: "Schicht ohne Besetzung", art: "ausfall", objektArt: "schicht",
    stand: "server+emitter", quelle: "src/modules/zwillingZustand/laden.js:67 (zwilling_ausfall_melden, ohne Grund)", gesundheit: true,
    reagieren: SERVER_PROFILE.ausfall, pruefen: ["posten", "fahrgemeinschaft", "material", "bett", "bestaetigungen", "dokumente"],
    abschluss: "Ersatz bestätigt oder Restfolge vom Verantwortlichen ausdrücklich angenommen" }),
  z({ id: "schicht_verschoben", konzept: "12.1 Vacation déplacée", titel: "Planänderung", art: "planaenderung", objektArt: "projekt",
    stand: "server+emitter", quelle: "src/modules/zwillingZustand/planAenderung.js:21",
    reagieren: SERVER_PROFILE.planaenderung, pruefen: ["identitaet", "teilnehmer", "bestaetigung", "fahrer", "bett", "material", "ln", "lot"],
    abschluss: "Versionen stimmen, Pflichten wieder erfüllt" }),
  z({ id: "fahrer_fehlt", konzept: "12.1 Conducteur indisponible", titel: "Fahrer fällt aus", art: null, objektArt: "fahrzeug",
    stand: "befund", quelle: "src/modules/zwillingRegler/verhalten/fahrgemeinschaftZwilling.js:24 (fahrgemeinschaftBefund) ; V2 : ressourcen/fahrzeug.js FAHRER_FEHLT",
    reagieren: ["fahrgemeinschaft", "fuhrpark", "einsatzleiter"], pruefen: ["mitfahrer", "rueckfahrt", "transfer", "fahrzeugkonflikt"],
    abschluss: "Gruppe zulässig, Fahrt bestätigt oder Mitfahrer neu verteilt" }),
  z({ id: "panne", konzept: "12.1 Panne ou indisponibilité véhicule", titel: "Panne am Fahrzeug", art: "panne", objektArt: "fahrzeug",
    stand: "server_ohne_emitter", quelle: "src/modules/fuhrpark/hooks.js:112 (panneMelden) + fuhrpark/panneWerkstatt1213.js:16 ; Server-art panne (zwilling:concept_reste)",
    reagieren: SERVER_PROFILE.panne, pruefen: ["einsaetze_bis_rueckkehr", "ersatzfahrzeuge", "miete"],
    abschluss: "Zuteilungen machbar und Antworten der Betroffenen erhalten" }),
  z({ id: "material_fehlt", konzept: "12.1 Matériel absent ou retour défectueux", titel: "Material fehlt", art: null, objektArt: "material",
    stand: "befund", quelle: "src/lib/zwilling/machbarkeit.js:552 (materialZeile) ; material/logic.js:1010 (artikelStand, defekt) ; V2 : ressourcen/material.js MAT_FEHLT",
    reagieren: ["material", "einsatzleiter"], pruefen: ["bestand", "reserviert", "versand", "andere_baustellen"],
    abschluss: "Menge am richtigen Ort bestätigt, ohne ein nicht verfügbares Stück zu binden" }),
  z({ id: "unterkunft_weg", konzept: "12.1 Hébergement annulé", titel: "Unterkunft fehlt", art: null, objektArt: "unterkunft",
    stand: "befund", quelle: "src/modules/unterkunft/aufenthaltEntfernen.js (Aufenthalt entfernt) ; zwillingRegler/verhalten/unterkunftZwilling.js ; V2 : ressourcen/betten.js",
    reagieren: ["unterkunft", "einsatzleiter", "fahrgemeinschaft"], pruefen: ["naechte", "bewohner", "ersatzfahrt", "stornobedingungen"],
    abschluss: "Lösung für jede nötige Nacht bestätigt, Restkosten benannt" }),
  z({ id: "nachweis_ablauf", konzept: "12.1 Échéance d'un titre ou d'une instruction", titel: "Nachweis läuft ab", art: "nachweis_ablauf", objektArt: "dokument",
    stand: "server+emitter", quelle: "src/modules/zwillingZustand/n3Emittenten1213.js:64",
    reagieren: SERVER_PROFILE.nachweis_ablauf, pruefen: ["ungueltig_ab", "betroffene_schichten", "erneuerung", "ersatz"],
    abschluss: "Gültiger Nachweis zum Termin oder zulässige Ersatzzuteilung" }),
  z({ id: "aufnahme", konzept: "12.1 Nouvelle personne", titel: "Aufnahme", art: "aufnahme", objektArt: "person",
    stand: "server+emitter", quelle: "src/modules/zwillingZustand/n3Emittenten1213.js:49 (verwaltung/mitarbeiterAnlegen.js)",
    reagieren: SERVER_PROFILE.aufnahme, pruefen: ["akte", "konto", "rolle", "ausruestung", "zugang", "unterweisung"],
    abschluss: "Die für den ersten Einsatz nötigen Bedingungen sind erfüllt" }),
  z({ id: "schicht_ende", konzept: "12.1 Fin de vacation", titel: "Schichtende", art: null, objektArt: "schicht",
    stand: "v2", quelle: "aucun événement : durchfuehrung/differenz.js:151 calcule l'écart a posteriori",
    reagieren: ["lnb", "einsatzleiter"], pruefen: ["plan", "feststellung", "meldungen", "zeiterfassung", "nachweis"],
    abschluss: "Abweichungen erklärt oder Abweichungsakte zugewiesen" }),
  z({ id: "ln_abgelehnt", konzept: "12.1 LN rejeté ou incomplet", titel: "LN abgelehnt", art: "ln_abgelehnt", objektArt: "ln",
    stand: "server+emitter", quelle: "src/modules/zwillingZustand/assistenten.js:89 (lnAbgelehntEreignisse)",
    reagieren: SERVER_PROFILE.ln_abgelehnt, pruefen: ["schicht_version", "korrektur", "unterschrift", "projekt", "kalender"],
    abschluss: "Annehmbare Version beim berechtigten Empfänger angekommen" }),
  z({ id: "lv_knapp", konzept: "12.1 Quantité LV bientôt épuisée", titel: "LV-Menge knapp", art: null, objektArt: "lv_position",
    stand: "befund", quelle: "src/modules/zwillingZustand/conceptLvWaechter1214.js (concept:lv_waechter_1214)",
    reagieren: ["projektmanager", "lnb"], pruefen: ["nachweise", "verbrauch", "prognose", "nachtrag"],
    abschluss: "Restmenge festgestellt, Entscheidung oder Nachtrag im Projekt" }),
  z({ id: "rechnung", konzept: "12.1 Facture absente ou corrigée", titel: "Rechnung offen", art: null, objektArt: "projekt", geld: true,
    stand: "v2", quelle: "aucun événement : ln/erloesSchicht.js, statistik/wirtschaft.js (lecture seulement, profils Geld)",
    reagieren: ["projektmanager", "statistiker"], pruefen: ["referenzen", "schichten", "gutschrift", "zahlungseingang"],
    abschluss: "Wirtschaftlicher Abgleich belegt, Rest offen benannt" }),
  z({ id: "baustellenende", konzept: "12.1 Fin d'un chantier", titel: "Baustellenende", art: "baustellenende", objektArt: "baustelle",
    stand: "server+emitter", quelle: "src/modules/zwillingZustand/n3Emittenten1213.js:43 (BaustellenAdressenPanel « Archivieren »)",
    reagieren: SERVER_PROFILE.baustellenende, pruefen: ["rueckgaben", "bett", "material", "fahrzeuge", "belege", "restmengen"],
    abschluss: "Abschlussliste belegt, Restausgaben und Lehren erfasst" }),
  z({ id: "terrain_alarm", konzept: "12.1 Alerte grave du terrain", titel: "Schwere Meldung", art: "arbeitsunfall", objektArt: "schicht",
    stand: "server+emitter", quelle: "Ausfallweg (zwilling_ausfall_melden) ; serveur : arbeitsunfall jamais par la porte générale", gesundheit: true, prioritaet: true,
    reagieren: SERVER_PROFILE.arbeitsunfall, pruefen: ["vorrangweg", "berechtigte_empfaenger", "nachverfolgung"],
    abschluss: "Empfang und Bearbeitung im vorgesehenen Fachweg" }),
  z({ id: "verantwortlich_fehlt", konzept: "12.1 Absence d'un responsable", titel: "Funktion ungedeckt", art: null, objektArt: "funktion",
    stand: "befund", quelle: "src/modules/tagesbericht/vertretungQuelle.js:198 (ungedecktJeFunktion) ; V2 : ressourcen/buero.js BUERO_UNGEDECKT",
    reagieren: ["teamleiter", "chefin"], pruefen: ["vertreter", "akten", "rechte", "fristen", "last"],
    abschluss: "Übergabe angenommen oder Akten ohne Vertretung der Leitung vorgelegt" }),
]);

export const ereignisDef = (id) => EREIGNISSE.find((e) => e.id === id) || null;
export const ereignisDefFuerArt = (art) => EREIGNISSE.find((e) => e.art === art) || ereignisDef(r10DefId(art)) || ereignisDef(l2DefId(art)) || null;   // R10 (18.12) : + les arts du serveur R10, clé AN seulement (AUS : null comme hier)

const txt = (v) => (v == null ? "" : String(v)).trim();

/** Normalise un événement reçu (serveur, écran ou V2) : { id, def, art, objektArt, objektRef, engagementIds, segmente,
 *  frist, kanal, version, aenderung, zeit }. L'id d'un événement d'objet est celui du serveur :
 *  `ereignis:<art>:<objektArt>:<objektRef>` (même règle que zwilling_ereignis_melden) → deux canaux, un seul fait. */
export function ereignisNormalisieren(e) {
  if (!e || typeof e !== "object") return null;
  const def = ereignisDef(txt(e.typ)) || ereignisDefFuerArt(txt(e.art));
  if (!def) return null;
  const art = def.art || (r10DefId(txt(e.art)) === def.id ? txt(e.art) : def.id);   // R10 (18.12) : l'art du serveur garde son nom (id = celui du serveur) ; AUS : def.art || def.id comme hier
  const objektArt = txt(e.objektArt) || def.objektArt;
  const objektRef = txt(e.objektRef);
  if (!objektRef) return null;
  return {
    id: txt(e.id) || `ereignis:${art}:${objektArt}:${objektRef}`.toLowerCase(),
    def: def.id, art, objektArt, objektRef,
    engagementIds: [...new Set((e.engagementIds || []).map(txt).filter(Boolean))],
    segmente: (e.segmente || []).filter((s) => s && Number.isInteger(s.von) && Number.isInteger(s.bis) && s.von < s.bis),
    frist: Number.isInteger(e.frist) ? e.frist : null,
    kanal: txt(e.kanal) || "app",
    version: Number.isInteger(e.version) ? e.version : 1,
    aenderung: Array.isArray(e.aenderung) ? e.aenderung.map(txt).filter(Boolean) : [],
    text: txt(e.text),
    zeit: Number.isInteger(e.zeit) ? e.zeit : null,
    gesundheit: def.gesundheit === true, geld: def.geld === true, prioritaet: def.prioritaet === true,
  };
}

/** Les événements que les verdicts V2 font naître (là où l'app n'émet rien). Aucun motif, aucune personne.
 *  La frist : le début du segment (après, l'option a disparu). */
export function ereignisseAusVerdikten(verdikte = []) {
  const out = [];
  const add = (typ, v, objektRef, objektArt) => out.push({ typ, objektRef, objektArt, engagementIds: [v.engagementId],
    segmente: v.fehlend.map((f) => f.segment).filter(Boolean), frist: v.fehlend[0] && v.fehlend[0].segment ? v.fehlend[0].segment.von : null, kanal: "v2" });
  for (const v of Array.isArray(verdikte) ? verdikte : []) {
    if (!v || v.zustand === "bereit" || !Array.isArray(v.gruende)) continue;
    const codes = new Set(v.gruende.map((g) => g.code));
    if (v.domaene === "fahrzeug") {
      if (codes.has("FAHRER_FEHLT")) add("fahrer_fehlt", v, `fahrer|${v.engagementId}`, "fahrzeug");
      if (codes.has("FZ_PANNE") && v.fehlend.some((f) => f.typ === "fahrzeug")) for (const ref of panneRefs(v)) add("panne", v, ref, "fahrzeug");   // I160e R22 (fix:v2_panne_je_fahrzeug_1219) : AUS = [la Schicht], la ligne d'hier
    } else if (v.domaene === "bett" && v.fehlend.length) add("unterkunft_weg", v, `bett|${v.engagementId}`, "unterkunft");
    else if (v.domaene === "material" && codes.has("MAT_FEHLT")) add("material_fehlt", v, `material|${v.engagementId}`, "material");
    else if (v.domaene === "buero" && codes.has("BUERO_UNGEDECKT")) add("verantwortlich_fehlt", v, `funktion|${v.funktionId || v.engagementId}`, "funktion");
  }
  return out.map(ereignisNormalisieren).filter(Boolean);
}
