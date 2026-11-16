// ============================================================
//  PROJEKTIERUNG · LA SIGNALISATION DES LANGSAMFAHRSTELLEN (calcul pur)
//
//  Ordre du propriétaire (16.11.2026) : la Lf-Signalisierung doit être
//  complète — plusieurs zones, plusieurs voies, tous les cas particuliers.
//  Ce fichier ne dessine rien et n'écrit aucun texte d'écran : il rend des
//  emplacements, des quantités et des codes d'alerte.
//
//  RIEN N'EST DEVINÉ. Chaque règle ci-dessous a été lue dans le texte
//  original, le 16.11.2026 ; ce qu'aucun texte public ne fixe se saisit.
//
//  [SB]   DB InfraGO AG, Richtlinie 301 « Signalbuch (SB) », édition INB 2027
//         (gültig ab 13.12.2026), Modul 301.0501 « Langsamfahrsignale (Lf) »
//         et Modul 301.0002 « Allgemeine Bestimmungen », Abschnitt 2 et 4.
//         https://www.dbinfrago.com/resource/blob/13699534/f8aa2f00d7c281a066d7846bbeb1e41a/Ril-301-INB-2027-data.pdf
//  [ESO]  Eisenbahn-Signalordnung 1959, Anlage, Abschnitt B VI (23), état :
//         Art. 517 V v. 31.8.2015. https://www.gesetze-im-internet.de/eso_1959/ESO_1959.pdf
//  [EBO]  Eisenbahn-Bau- und Betriebsordnung § 35 Abs. 4.
//         https://www.gesetze-im-internet.de/ebo/__35.html
//  [408]  DB InfraGO AG, Richtlinie 408.21–27 (INB 2027) : 408.2341 Abschn. 1
//         Abs. 3 c) et Abschn. 2 Abs. 1 ; 408.2651 Abschn. 1 Abs. 1.
//         https://www.dbinfrago.com/resource/blob/13699600/e6bdc880ef61942ca58c78f35b535e76/Ril-408-21-27-INB-2027-data.pdf
//  [483]  DB InfraGO AG, Richtlinie 483.0101A01 « Vorgesehene streckenseitige
//         Beeinflussungen », gültig ab 14.12.2025 (INB 2026 et 2027), et
//         483.0101 Abschn. 4 Abs. 2.
//         https://www.dbinfrago.com/resource/blob/13699418/d28bbc8496df3bc9141e28b4eb304bf9/Ril-483-0101A01-INB-2027-data.pdf
//  [483a] La même annexe dans son édition du 08.06.2014 (remplacée), lue sur
//         une copie tierce : https://www.jonroma.net/media/rail/opdocs/world/germany/ril/rw_483_0101A01.pdf
//
//  Ce que les textes fixent, et où :
//    · Kennziffer = vitesse / 10 ; seules 0,5 et 1 à 15 existent ........ [SB] 301.0501, 2 (3) (7)
//    · Lf 1 « in der Regel » au Bremsweg der Strecke avant Lf 2 ......... [SB] 301.0501, 2 (8)
//    · distance plus courte : seulement admise par l'EIU, et annoncée ... [SB] 301.0501, 2 (11)
//    · Lf 2 au début, Lf 3 à la fin de la section ...................... [SB] 301.0501, 4 (3), 5 (3)
//    · la vitesse vaut jusqu'à ce que le dernier véhicule ait quitté la
//      section : Lf 3 se pose à la fin, SANS longueur de train ......... [SB] 301.0501, 2 (6)
//    · zones qui se suivent sans intervalle : pas de Lf 3 entre elles ;
//      la seconde plus lente → son Lf 1 derrière le Lf 2 de la première,
//      qui s'allonge au besoin jusqu'au Bremsweg ; la seconde plus rapide
//      → son Lf 1 juste devant son Lf 2 ................................ [SB] 301.0501, 2 (10), 5 (4)
//    · début après une Strecken- oder Fahrwegverzweigung : Richtungspfeil
//      au Lf 1, répété au Lf 2 s'il est lui aussi avant la bifurcation .. [SB] 301.0501, 2 (9), 4 (6)
//    · second Lf 1 sans les feux jaunes quand des trains commencent ou
//      repartent derrière le Lf 1 ; dans la zone, Lf 1 sans feux puis
//      Lf 2 au Halteplatz ou derrière la dernière aiguille ............. [SB] 301.0501, 2 (12), 4 (7)
//    · Lf 1/2 (domaine DV 301) : Bahnhofshauptgleise qui ne sont pas des
//      durchgehende Hauptgleise ; au début de la voie, à droite, sans
//      annonce ; éclairé de nuit ....................................... [SB] 301.0501, 3
//    · côté : à droite en règle ; à gauche sur ligne à deux voies pour
//      les circulations contre le sens habituel, en pleine voie ........ [SB] 301.0002, 2 (3) a)
//      Lf 3 sur voie unique : à droite à la DB AG ..................... [SB] 301.0501, 5 (3)
//    · le Bremsweg est fixé par l'EIU pour chaque ligne et donné dans
//      les örtliche Zusätze ; plafonds 1 000 m / 700 m ................. [SB] 301.0002, 2 (4) ; [EBO]
//    · PZB : où un aimant se trouve QUAND il existe ................... [483], tableau PZB_483
//
//  Ce qui n'est PAS public et reste saisi :
//    · le Bremsweg de la ligne (örtliche Zusätze / Streckenbuch) ;
//    · SI une Langsamfahrstelle reçoit des aimants : l'annexe [483] dit
//      partout « nicht generell vorhanden » ; la règle de planification
//      (Ril 819.1310) n'est pas publiée. Le module ne pose donc aucun
//      aimant de lui-même : la Betra le demande (`magnete`), ou le
//      planificateur demande la disposition de [483] (`pzbRegel`) ;
//    · hauteur et distance au rail des signaux (Ril 819, non publiée).
//
//  Une contradiction relevée, et laissée ouverte : pour le GM 500 Hz des
//  Kennziffern 0,5 à 3, l'édition en vigueur de [483] écrit « 150 m vor
//  einem Signal Lf 1 oder Lf 6 », l'édition 2014 [483a] écrivait « 150 m vor
//  Geschwindigkeitswechsel (Lf 2, Lf 5, Lf 7, Zs 3) » et le dessinait ainsi.
//  Le signal de référence de cet aimant n'a donc PAS de valeur par défaut.
//
//  Compléments du 16.11.2026 (2e passe), et ce qui reste paramètre :
//    · « Lf 3 à la longueur de train » : NON. [SB] 301.0501, 2 (6) pose la
//      Endscheibe à la fin de la section ; c'est le conducteur qui attend que
//      son dernier véhicule l'ait quittée. `lfEndeVersatzM` reste un réglage
//      (0 par défaut) et lève une alerte dès qu'il déplace le Lf 3.
//    · distance Lf 1 → Lf 2 : le Bremsweg der Strecke, saisi. Les valeurs
//      1 000 m et 700 m sont les plafonds de [EBO] ; 400 m se rencontre sur
//      des Nebenbahnen. `LF_BREMSWEG_UEBLICH` ne sert qu'à proposer ces
//      valeurs à la saisie : aucune n'est posée d'office, aucune table
//      « vitesse de ligne → distance » n'est appliquée (aucun texte public lu
//      n'en fixe pour les Lf-Signale).
//    · vitesse de ligne (`vStreckeKmh`, facultative) : quand elle n'est pas
//      supérieure à la vitesse de la zone, ce n'est pas une Langsamfahrstelle
//      pour ce sens → alerte `lf_strecke_nicht_schneller`, rien n'est retiré.
//    · Lf 4 / Lf 5 (et Lf 6 / Lf 7) : signaux ORTSFEST des ständige
//      Langsamfahrstellen ([SB] 301.0501) ; une Langsamfahrstelle
//      vorübergehend d'une Betra n'en pose pas. Hors périmètre, non calculés.
//
//  La kilométrie est supposée continue : un Kilometersprung ou une
//  Fehllänge entre un signal et sa zone ne se voit pas ici.
//
//  Sens : "steigend" = le train roule vers les km croissants.
// ============================================================
import { kmZahl } from "./regeln.js";
import { PARAMETER, regelwerk } from "./regelwerk.js";

const Q_BREMSWEG = "Signalbuch (Ril 301), Modul 301.0002 Abschnitt 2 Abs. 4: vom Infrastrukturunternehmer je Strecke festgelegt, in den örtlichen Zusätzen angegeben";
/** La source du Bremsweg der Strecke, telle que le Signalbuch la donne (pour regelwerk.js : `lfBremswegM`). */
export const LF_QUELLE_BREMSWEG = Q_BREMSWEG;
const Q_EBO = "EBO § 35 Abs. 4 (größte Bremswege 1 000 m bzw. 700 m)";
const Q_483_ORT = "Ril 483.0101A01 (gültig ab 14.12.2025), Abschnitt 1 Abs. 1 und 2: 6 m vor bis 6 m hinter dem Signal";
const Q_483_500 = "Ril 483.0101A01 (gültig ab 14.12.2025), Abschnitt 4 lfd. Nr. 7; Ausgabe 08.06.2014, Abschnitt 5";
const Q_483_BEZUG = "Ril 483.0101A01: Ausgabe 14.12.2025 nennt Lf 1, Ausgabe 08.06.2014 nennt Lf 2 – ungeklärt, wird gewählt";

/**
 * Les paramètres propres à la Lf-Signalisierung, à ranger dans regelwerk.js
 * (même forme). `lfBremswegM` et `lfEndeVersatzM` y sont déjà.
 */
export const LF_PARAMETER = Object.freeze({
  lfBremswegMaxHauptbahnM: { wert: 1000, einheit: "m", min: 1000, max: 1000, quelle: Q_EBO },
  lfBremswegMaxNebenbahnM: { wert: 700, einheit: "m", min: 700, max: 700, quelle: Q_EBO },
  pzbGmAmSignalToleranzM: { wert: 6, einheit: "m", min: 0, max: 6, quelle: Q_483_ORT },
  pzbGm500AbstandM: { wert: 150, einheit: "m", min: 150, max: 150, quelle: Q_483_500 },
  /** Signal de référence du GM 500 Hz : aucune valeur par défaut (contradiction entre deux éditions). */
  pzbGm500Bezug: { wert: null, werte: ["lf1", "lf2"], quelle: Q_483_BEZUG },
});

/**
 * Bremswege der Strecke proposés à la saisie (m). Proposition seulement : la
 * valeur de la ligne vient des örtliche Zusätze. 1 000 et 700 : [EBO] § 35
 * Abs. 4 ; 400 : rencontré sur des Nebenbahnen, sans texte public lu ici.
 */
export const LF_BREMSWEG_UEBLICH = Object.freeze([1000, 700, 400]);

/** Les Kennziffern qui existent pour Lf 1 et Lf 1/2 ([SB] 301.0501, 2 (7) et 3 (4)). */
export const LF_KENNZIFFERN = Object.freeze([0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);

/**
 * [483] : où se trouve un aimant d'une Langsamfahrstelle QUAND il existe.
 * `bezug` = le signal de référence ; versatzM < 0 = avant lui dans le sens de
 * marche ; pruefKmh = Prüfgeschwindigkeit d'une Geschwindigkeits-
 * Überwachungseinrichtung (Nennwert, ± 5 km/h) ; `ref` = Abschnitt / lfd. Nr.
 */
export const PZB_483 = Object.freeze([
  { art: "gm1000", frequenzHz: 1000, bezug: "lf1", versatzM: 0, kzVon: 0.5, kzBis: 7, pruefKmh: null, ref: "3/4" },
  { art: "gue1000", frequenzHz: 1000, bezug: "lf1", versatzM: 0, kzVon: 8, kzBis: 8, pruefKmh: 95, ref: "3/5" },
  { art: "gue1000", frequenzHz: 1000, bezug: "lf1", versatzM: 0, kzVon: 9, kzBis: 9, pruefKmh: 105, ref: "3/5" },
  { art: "gue2000", frequenzHz: 2000, bezug: "lf2", versatzM: -485, kzVon: 10, kzBis: 10, pruefKmh: 120, ref: "2/6" },
  { art: "gue2000", frequenzHz: 2000, bezug: "lf2", versatzM: -405, kzVon: 11, kzBis: 11, pruefKmh: 130, ref: "2/6" },
  { art: "gue2000", frequenzHz: 2000, bezug: "lf2", versatzM: -355, kzVon: 12, kzBis: 12, pruefKmh: 135, ref: "2/6" },
  { art: "gue2000", frequenzHz: 2000, bezug: "lf2", versatzM: -315, kzVon: 13, kzBis: 13, pruefKmh: 140, ref: "2/6" },
  { art: "gue2000", frequenzHz: 2000, bezug: "lf2", versatzM: -215, kzVon: 14, kzBis: 14, pruefKmh: 150, ref: "2/6" },
  { art: "gm500", frequenzHz: 500, bezug: null, versatzM: -150, kzVon: 0.5, kzBis: 3, pruefKmh: null, ref: "4/7" },
  // Seulement sur un Fahrweg qui quitte un domaine ETCS Level 2 (lfd. Nr. 16).
  { art: "gue2000", frequenzHz: 2000, bezug: "lf2", versatzM: -150, kzVon: 4, kzBis: 4, pruefKmh: 55, ref: "2/16", etcsAusfahrt: true },
  { art: "gue2000", frequenzHz: 2000, bezug: "lf2", versatzM: -150, kzVon: 5, kzBis: 5, pruefKmh: 65, ref: "2/16", etcsAusfahrt: true },
  { art: "gue2000", frequenzHz: 2000, bezug: "lf2", versatzM: -150, kzVon: 6, kzBis: 6, pruefKmh: 75, ref: "2/16", etcsAusfahrt: true },
  { art: "gue2000", frequenzHz: 2000, bezug: "lf2", versatzM: -150, kzVon: 7, kzBis: 7, pruefKmh: 85, ref: "2/16", etcsAusfahrt: true },
  { art: "gue2000", frequenzHz: 2000, bezug: "lf2", versatzM: -150, kzVon: 8, kzBis: 8, pruefKmh: 95, ref: "2/16", etcsAusfahrt: true },
  { art: "gue2000", frequenzHz: 2000, bezug: "lf2", versatzM: -150, kzVon: 9, kzBis: 9, pruefKmh: 105, ref: "2/16", etcsAusfahrt: true },
]);

/** Le poids d'une alerte : bloque, se vérifie et s'acquitte, ou se lit. */
export const LF_HINWEIS_ART = Object.freeze({
  km_fehlt: "sperrend", lf_geschwindigkeit_fehlt: "sperrend", lf_geschwindigkeit_kein_zehner: "sperrend",
  lf_geschwindigkeit_ueber_kennziffer: "sperrend", lf_bremsweg_fehlt: "sperrend", lf_richtung_unbekannt: "sperrend",
  lf_magnet_unvollstaendig: "sperrend", parameter_ausserhalb_regel: "sperrend", lf_stellen_ueberlappen: "sperrend",
  lf_anschliessend_gleiche_geschwindigkeit: "sperrend", lf_zusatzsignal_ausserhalb: "sperrend",
  lf_gleis_fehlt: "zu_quittieren", lf_stelle_ohne_laenge: "zu_quittieren", lf1_abstand_verkuerzt: "zu_quittieren",
  lf1_abstand_ueber_bremsweg: "zu_quittieren", lf_bremsweg_ueber_ebo: "zu_quittieren", lf_erste_stelle_verlaengert: "zu_quittieren",
  lf1_vor_ende_anderer_stelle: "zu_quittieren", lf_richtungspfeil_lf1: "zu_quittieren", lf_verzweigung_in_langsamfahrstelle: "zu_quittieren",
  lf12_nur_dv301_bahnhofsgleis: "zu_quittieren", lf_seite_pruefen: "zu_quittieren", lf_pzb_weicht_von_483_ab: "zu_quittieren",
  lf_pzb_500_bezug_offen: "zu_quittieren", lf_pzb_keine_regelanordnung: "zu_quittieren", lf_magnet_bezug_ohne_signal: "zu_quittieren",
  lf_km_negativ: "zu_quittieren", lf_endscheibe_versetzt: "zu_quittieren", lf_strecke_nicht_schneller: "zu_quittieren",
  lf_signale_links_gegenrichtung: "info", lf3_entfaellt_anschluss: "info", lf1_unmittelbar_vor_lf2: "info",
  lf_hauptsignal_zwischen_lf1_lf2: "info", lf_anzeigegefuehrt_befehl: "info", lf_zweites_lf1_bekanntgeben: "info",
});
export const lfHinweisArt = (code) => LF_HINWEIS_ART[code] || "zu_quittieren";

const rund3 = (x) => Math.round(x * 1000) / 1000;
const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const RICHTUNGEN = ["steigend", "fallend"];
const BEZUEGE = ["lf1", "lf2", "lf3"];
/** Deux zones se suivent « unmittelbar » quand leur écart est nul, au mètre près. */
const ANSCHLUSS_M = 0.5;

/** Kennziffer d'une vitesse, ou le code de ce qui l'empêche. */
export function lfKennziffer(vKmh) {
  if (!istZahl(vKmh) || vKmh <= 0) return { fehler: "lf_geschwindigkeit_fehlt" };
  const kz = vKmh / 10;
  if (LF_KENNZIFFERN.some((k) => Math.abs(k - kz) < 1e-9)) return { kennziffer: rund3(kz) };
  // Un multiple de dix au-delà de 150 km/h n'a pas de Kennziffer ; toute
  // autre valeur ne s'écrit pas en dizaines.
  if (Math.abs(kz - Math.round(kz)) < 1e-9) return { fehler: "lf_geschwindigkeit_ueber_kennziffer" };
  return { fehler: "lf_geschwindigkeit_kein_zehner" };
}

/** La fréquence qu'une désignation saisie nomme (« 1000 Hz », « GM 500 »…), ou null. */
const frequenz = (art) => { const m = /(500|1000|2000)/.exec(String(art || "")); return m ? Number(m[1]) : null; };

/**
 * [483] : la disposition décrite pour une vitesse. Ne dit PAS que les aimants
 * sont nécessaires (« nicht generell vorhanden ») : c'est la Betra qui le dit.
 * @returns {Array} les lignes de PZB_483 qui valent pour cette Kennziffer
 */
export function pzbRegelanordnung(vKmh, { etcsAusfahrt = false } = {}) {
  const k = lfKennziffer(vKmh);
  if (k.fehler) return [];
  return PZB_483.filter((z) => k.kennziffer >= z.kzVon && k.kennziffer <= z.kzBis && (etcsAusfahrt || !z.etcsAusfahrt));
}

/** Les réglages : ceux de regelwerk.js, puis ceux de ce fichier, avec leurs bornes. */
function lfWerte(optionen) {
  if (optionen.werte) {
    const w = { ...optionen.werte };
    for (const [k, p] of Object.entries(LF_PARAMETER)) if (w[k] === undefined) w[k] = p.wert;
    return { werte: w, verstoesse: [] };
  }
  const basis = regelwerk(optionen);
  const werte = { ...basis.werte };
  const verstoesse = [...basis.verstoesse];
  for (const [k, p] of Object.entries(LF_PARAMETER)) {
    werte[k] = p.wert;
    const v = optionen[k];
    if (v == null) continue;
    const falsch = p.werte ? !p.werte.includes(v) : !istZahl(v) || (p.min != null && v < p.min) || (p.max != null && v > p.max);
    if (falsch) verstoesse.push({ code: "parameter_ausserhalb_regel", parameter: k, wert: v });
    else werte[k] = v;
  }
  return { werte, verstoesse };
}

/** Ordre de marche : km croissants ou décroissants selon le sens ; un km encore ouvert se lit en dernier. */
const kmFolge = (x, y) => (x.km == null || y.km == null ? Number(x.km == null) - Number(y.km == null) : (x.richtung === "steigend" ? 1 : -1) * (x.km - y.km));
/** Le rang ne sert qu'au tri : il ne sort pas du calcul. */
const ohneRang = (x) => { const y = { ...x }; delete y.rang; delete y.folge; return y; };
const gleisOrdnung = (a, b) => String(a).localeCompare(String(b), "de", { numeric: true });

/** Vérifie une zone et la ramène à des nombres. Rend {fehler} dans l'ordre du premier manque. */
function stellePruefen(stelle, werte) {
  const a = kmZahl(stelle.kmVon);
  const b = kmZahl(stelle.kmBis);
  if (a == null || b == null) return { fehler: "km_fehlt" };
  const jeRichtung = stelle.vKmh && typeof stelle.vKmh === "object";
  const gewollt = stelle.richtungen && stelle.richtungen.length ? stelle.richtungen
    : jeRichtung ? RICHTUNGEN.filter((r) => stelle.vKmh[r] != null) : RICHTUNGEN;
  const v = {};
  const kz = {};
  for (const r of gewollt) {
    const wert = jeRichtung ? stelle.vKmh[r] : stelle.vKmh;
    const k = lfKennziffer(wert);
    if (k.fehler) return { fehler: k.fehler };
    v[r] = wert;
    kz[r] = k.kennziffer;
  }
  if (!gewollt.length) return { fehler: "lf_geschwindigkeit_fehlt" };
  const lf12 = stelle.art === "lf12";
  let bremsweg = werte.lfBremswegM;
  if (stelle.bremswegM != null) {
    const p = PARAMETER.lfBremswegM;
    if (!istZahl(stelle.bremswegM) || stelle.bremswegM < p.min || stelle.bremswegM > p.max) return { fehler: "parameter_ausserhalb_regel" };
    bremsweg = stelle.bremswegM;
  }
  // Le Lf 1/2 n'est pas annoncé : lui seul se passe du Bremsweg.
  if (!lf12 && !(istZahl(bremsweg) && bremsweg > 0)) return { fehler: "lf_bremsweg_fehlt" };
  if (gewollt.some((r) => !RICHTUNGEN.includes(r))) return { fehler: "lf_richtung_unbekannt" };
  const magnete = stelle.magnete || [];
  if (magnete.some((m) => !m || !m.art || !BEZUEGE.includes(m.bezug))) return { fehler: "lf_magnet_unvollstaendig" };
  let abstand = bremsweg;
  if (!lf12 && stelle.lf1AbstandM != null) {
    if (!istZahl(stelle.lf1AbstandM) || stelle.lf1AbstandM <= 0) return { fehler: "parameter_ausserhalb_regel" };
    abstand = stelle.lf1AbstandM;
  }
  return { klein: Math.min(a, b), gross: Math.max(a, b), richtungen: gewollt, v, kz, lf12, bremsweg: lf12 ? null : bremsweg, abstand: lf12 ? null : abstand, magnete };
}

/** Le côté de la voie, vu dans le sens de marche ([SB] 301.0002, 2 (3)). */
function seiteVon(stelle, richtung) {
  if (stelle.streckenart === "zweigleisig" && stelle.ort === "strecke" && RICHTUNGEN.includes(stelle.gewoehnlicheRichtung)
    && richtung !== stelle.gewoehnlicheRichtung) return "links";
  return "rechts";
}

/**
 * Toutes les Langsamfahrstellen d'un plan, voie par voie et sens par sens.
 *
 * @param {Array<object>} stellen  une zone :
 *   gleis, kmVon, kmBis,
 *   vKmh            nombre, ou { steigend, fallend } quand la vitesse diffère par sens
 *   vStreckeKmh     vitesse de la ligne à cet endroit, si elle est connue (contrôle seulement)
 *   richtungen      ["steigend"], ["fallend"] ; absent = les deux
 *   art             "lf12" = Langsamfahrbeginnscheibe au lieu de Lf 1 + Lf 2
 *   bremswegM       Bremsweg de CETTE ligne, s'il diffère du réglage commun
 *   lf1AbstandM     distance Lf 1 → Lf 2 admise par l'EIU, si elle n'est pas le Bremsweg
 *   streckenart     "eingleisig" | "zweigleisig" ; ort : "strecke" | "bahnhof" ;
 *   gewoehnlicheRichtung  le sens habituel de la voie (ligne à deux voies)
 *   verzweigungen   [{ km, richtung? }]  Strecken- oder Fahrwegverzweigungen
 *   richtungspfeil  "lf1" | "lf1_lf2" : flèche demandée par le planificateur
 *   zusatz          [{ km, richtung? }]  Halteplatz, dernière aiguille : signaux répétés
 *   hauptsignale    [{ km, richtung? }]
 *   bue             true : le Lf 3 porte la Tafel « BÜ »
 *   anzeigefuehrung true : la section est parcourue sous LZB / ETCS
 *   magnete         [{ art, bezug, versatzM? }]  aimants que la Betra demande
 *   pzbRegel        true : y ajouter la disposition de la Ril 483.0101A01 ; etcsAusfahrt
 * @param {object} optionen  `werte` déjà résolus, ou des réglages (lfBremswegM, lfEndeVersatzM, LF_PARAMETER)
 * @returns {{stellen:Array, signale:Array, magnete:Array, hinweise:Array, material:object, kmMin:number|null, kmMax:number|null}}
 */
export function lfPlanen(stellen, optionen = {}) {
  const { werte, verstoesse } = lfWerte(optionen);
  const hinweise = [];
  const melden = (code, mehr = {}) => { hinweise.push({ code, ...mehr }); };
  for (const x of verstoesse) melden("parameter_ausserhalb_regel", { parameter: x.parameter });
  const versatzEnde = werte.lfEndeVersatzM || 0;

  // ── 1. Chaque zone, puis un « parcours » par sens ──
  const liste = (stellen || []).map((stelle, index) => {
    const p = stellePruefen(stelle || {}, werte);
    const gleis = stelle && stelle.gleis != null && String(stelle.gleis).trim() !== "" ? String(stelle.gleis).trim() : null;
    if (p.fehler) { hinweise.push({ code: p.fehler, stelle: index, gleis }); return { index, gleis, fehler: p.fehler, laeufe: [] }; }
    return { index, gleis, stelle, ...p, laeufe: [] };
  });
  if (liste.length > 1) for (const e of liste) if (!e.fehler && e.gleis == null) melden("lf_gleis_fehlt", { stelle: e.index });

  const gruppen = new Map();
  for (const e of liste) {
    if (e.fehler) continue;
    for (const richtung of e.richtungen) {
      const s = richtung === "steigend" ? 1 : -1;
      const lauf = {
        e, richtung, s, v: e.v[richtung], kz: e.kz[richtung],
        anfang: s > 0 ? e.klein : e.gross, ende: s > 0 ? e.gross : e.klein,
        lf3: true, modus: "regel", verlaengertM: 0, seite: seiteVon(e.stelle, richtung),
      };
      e.laeufe.push(lauf);
      const k = `${e.gleis ?? ""}|${richtung}`;
      if (!gruppen.has(k)) gruppen.set(k, []);
      gruppen.get(k).push(lauf);
    }
  }

  // ── 2. Les zones d'une même voie et d'un même sens, dans l'ordre de marche ──
  for (const laeufe of gruppen.values()) {
    laeufe.sort((x, y) => x.s * x.anfang - y.s * y.anfang);
    // De la dernière à la première : une zone allongée change l'écart avec celle d'avant.
    for (let i = laeufe.length - 1; i > 0; i -= 1) {
      const A = laeufe[i - 1];
      const B = laeufe[i];
      const ort = { gleis: B.e.gleis, richtung: B.richtung };
      const luecke = B.s * (B.anfang - A.ende) * 1000;
      if (luecke < -ANSCHLUSS_M) { melden("lf_stellen_ueberlappen", { ...ort, stelle: B.e.index, andere: A.e.index }); continue; }
      if (A.e.lf12 || B.e.lf12) continue;
      if (luecke <= ANSCHLUSS_M) {
        // [SB] 301.0501, 5 (4) : pas de Lf 3 quand une seconde zone suit sans intervalle.
        A.lf3 = false;
        melden("lf3_entfaellt_anschluss", { ...ort, stelle: A.e.index, andere: B.e.index });
        if (B.v < A.v) {
          // 2 (10) : le Lf 1 de la seconde derrière le Lf 2 de la première,
          // qui s'allonge au besoin contre le sens de marche.
          const laengeA = A.s * (A.ende - A.anfang) * 1000;
          if (laengeA < B.e.abstand - ANSCHLUSS_M) {
            A.verlaengertM = Math.round(B.e.abstand - laengeA);
            A.anfang = rund3(A.ende - (A.s * B.e.abstand) / 1000);
            melden("lf_erste_stelle_verlaengert", { ...ort, stelle: A.e.index, andere: B.e.index, meter: A.verlaengertM });
          }
          B.modus = "hinter_lf2";
        } else if (B.v > A.v) {
          B.modus = "unmittelbar";
          melden("lf1_unmittelbar_vor_lf2", { ...ort, stelle: B.e.index });
        } else melden("lf_anschliessend_gleiche_geschwindigkeit", { ...ort, stelle: B.e.index, andere: A.e.index });
      } else if (luecke < B.e.abstand) {
        // Écart plus court que la distance d'annonce : le Lf 1 tombe dans la
        // zone précédente ou devant sa fin. Le Signalbuch ne règle que les
        // zones qui se touchent : c'est au planificateur de trancher.
        melden("lf1_vor_ende_anderer_stelle", { ...ort, stelle: B.e.index, andere: A.e.index });
      }
    }
  }

  // ── 3. Les signaux et les aimants ──
  const signale = [];
  const magnete = [];
  for (const e of liste) {
    if (e.fehler) continue;
    const st = e.stelle;
    const wo = { stelle: e.index, gleis: e.gleis };
    if (e.gross === e.klein) melden("lf_stelle_ohne_laenge", wo);
    if (e.lf12) melden("lf12_nur_dv301_bahnhofsgleis", wo);
    else {
      if (e.abstand < e.bremsweg) melden("lf1_abstand_verkuerzt", { ...wo, meter: e.abstand });
      if (e.abstand > e.bremsweg) melden("lf1_abstand_ueber_bremsweg", { ...wo, meter: e.abstand });
      const grenze = st.bahnart === "nebenbahn" ? werte.lfBremswegMaxNebenbahnM : werte.lfBremswegMaxHauptbahnM;
      if (istZahl(grenze) && e.bremsweg > grenze) melden("lf_bremsweg_ueber_ebo", { ...wo, meter: e.bremsweg });
    }
    if (st.streckenart === "zweigleisig" && (!["strecke", "bahnhof"].includes(st.ort)
      || (st.ort === "strecke" && !RICHTUNGEN.includes(st.gewoehnlicheRichtung)))) melden("lf_seite_pruefen", wo);
    if (st.anzeigefuehrung) melden("lf_anzeigegefuehrt_befehl", wo);
    if (versatzEnde > 0) melden("lf_endscheibe_versetzt", { ...wo, meter: versatzEnde });
    let zweitesLf1 = false;

    for (const L of e.laeufe) {
      const { s, richtung } = L;
      const ort = { ...wo, richtung };
      const vor = (km, meter) => rund3(km - (s * meter) / 1000);
      // `folge` : la place de la zone dans l'ordre de marche. À km égal, les
      // signaux d'une zone se lisent avant ceux de la suivante.
      const kopf = { stelle: e.index, gleis: e.gleis, richtung, seite: L.seite, folge: s * L.ende };
      const lf2Km = rund3(L.anfang);
      const lf1Km = e.lf12 ? null : L.modus === "unmittelbar" ? lf2Km : vor(lf2Km, e.abstand);
      const lf3Km = L.lf3 ? rund3(L.ende + (s * versatzEnde) / 1000) : null;
      const endeKm = rund3(L.ende);
      Object.assign(L, { lf1Km, lf2Km: e.lf12 ? null : lf2Km, lf12Km: e.lf12 ? lf2Km : null, lf3Km });
      if (L.seite === "links") melden("lf_signale_links_gegenrichtung", ort);
      // La ligne n'est pas plus rapide que la zone : pas de Langsamfahrstelle dans ce sens.
      if (istZahl(st.vStreckeKmh) && st.vStreckeKmh <= L.v) melden("lf_strecke_nicht_schneller", ort);
      if (lf1Km != null && lf1Km < 0) melden("lf_km_negativ", { ...ort, km: lf1Km });

      // La flèche de direction.
      let pfeilLf1 = st.richtungspfeil === "lf1" || st.richtungspfeil === "lf1_lf2";
      const pfeilLf2 = st.richtungspfeil === "lf1_lf2";
      const zwischen = (km, a, b) => s * km > s * a + 1e-9 && s * km < s * b - 1e-9;
      for (const vz of st.verzweigungen || []) {
        const km = kmZahl(vz && vz.km);
        if (km == null || (vz.richtung && vz.richtung !== richtung)) continue;
        if (lf1Km != null && zwischen(km, lf1Km, lf2Km)) { pfeilLf1 = true; melden("lf_richtungspfeil_lf1", { ...ort, km }); }
        else if (s * km >= s * lf2Km - 1e-9 && s * km < s * endeKm) melden("lf_verzweigung_in_langsamfahrstelle", { ...ort, km });
      }
      for (const hs of st.hauptsignale || []) {
        const km = kmZahl(hs && hs.km);
        if (km == null || (hs.richtung && hs.richtung !== richtung)) continue;
        if (lf1Km != null && zwischen(km, lf1Km, lf2Km)) melden("lf_hauptsignal_zwischen_lf1_lf2", { ...ort, km });
      }

      if (e.lf12) signale.push({ ...kopf, signal: "lf12", km: lf2Km, kennziffer: L.kz, lichter: false, richtungspfeil: false, bue: false, zweck: "regel", rang: 2 });
      else {
        signale.push({ ...kopf, signal: "lf1", km: lf1Km, kennziffer: L.kz, lichter: true, richtungspfeil: pfeilLf1, bue: false, zweck: "regel", anordnung: L.modus, rang: 1 });
        signale.push({ ...kopf, signal: "lf2", km: lf2Km, kennziffer: null, lichter: false, richtungspfeil: pfeilLf2, bue: false, zweck: "regel", rang: 2 });
      }
      if (lf3Km != null) signale.push({ ...kopf, signal: "lf3", km: lf3Km, kennziffer: null, lichter: false, richtungspfeil: false, bue: st.bue === true, zweck: "regel", rang: 4 });

      // Les signaux répétés ([SB] 301.0501, 2 (12) et 4 (7)).
      for (const z of st.zusatz || []) {
        const km = kmZahl(z && z.km);
        if (z && z.richtung && z.richtung !== richtung) continue;
        if (km == null || e.lf12) { melden("lf_zusatzsignal_ausserhalb", ort); continue; }
        const zwei = { ...kopf, km: rund3(km), lichter: false, richtungspfeil: false, bue: false };
        // Un Lf 1 répété « unmittelbar vor dem Lf 2 » se tient au km du Lf 2 (à un mètre) : c'est ainsi que la Betra l'écrit (« Lf 1w »).
        if (zwischen(km, lf1Km, lf2Km) || Math.abs(km - lf2Km) <= 0.0015) signale.push({ ...zwei, signal: "lf1", kennziffer: L.kz, zweck: "wiederholung", rang: 1 });
        else if (zwischen(km, lf2Km, endeKm)) {
          signale.push({ ...zwei, signal: "lf1", kennziffer: L.kz, zweck: "innen", rang: 1 });
          signale.push({ ...zwei, signal: "lf2", kennziffer: null, zweck: "innen", rang: 2 });
        } else { melden("lf_zusatzsignal_ausserhalb", { ...ort, km }); continue; }
        zweitesLf1 = true;
      }

      // Les aimants : ceux de la Betra, puis la disposition de [483] si elle est demandée.
      const orte = { lf1: lf1Km, lf2: lf2Km, lf3: lf3Km };
      const regel = pzbRegelanordnung(L.v, { etcsAusfahrt: st.etcsAusfahrt === true });
      const tol = werte.pzbGmAmSignalToleranzM ?? 0;
      L.magnete = [];
      for (const m of e.magnete) {
        const versatzM = m.versatzM || 0;
        const basis = orte[m.bezug];
        const km = basis == null ? null : rund3(basis + (s * versatzM) / 1000);
        if (km == null) melden("lf_magnet_bezug_ohne_signal", { ...ort, name: m.art });
        const f = frequenz(m.art);
        const passt = f != null && regel.some((z) => z.frequenzHz === f && (z.bezug == null ? m.bezug !== "lf3" : z.bezug === m.bezug)
          && Math.abs(versatzM - z.versatzM) <= (z.versatzM === 0 ? tol : 0));
        if (f != null && !passt) melden("lf_pzb_weicht_von_483_ab", { ...ort, name: m.art });
        L.magnete.push({ art: m.art, bezug: m.bezug, versatzM, km });
        magnete.push({ ...kopf, seite: "rechts", art: m.art, bezug: m.bezug, versatzM, km, pruefKmh: null, herkunft: "betra" });
      }
      if (st.pzbRegel) {
        if (!regel.length) melden("lf_pzb_keine_regelanordnung", ort);
        for (const z of regel) {
          const bezug = z.bezug || werte.pzbGm500Bezug || null;
          const versatzM = z.art === "gm500" ? -(werte.pzbGm500AbstandM ?? 150) : z.versatzM;
          const basis = bezug ? orte[bezug] : null;
          if (!bezug) melden("lf_pzb_500_bezug_offen", ort);
          else if (basis == null) melden("lf_magnet_bezug_ohne_signal", { ...ort, name: z.art });
          magnete.push({
            ...kopf, seite: "rechts", art: z.art, bezug, versatzM, km: basis == null ? null : rund3(basis + (s * versatzM) / 1000),
            pruefKmh: z.pruefKmh, herkunft: "ril483", ref: z.ref,
          });
        }
      }
    }
    if (zweitesLf1) melden("lf_zweites_lf1_bekanntgeben", wo);
  }

  // ── 4. Ordre de lecture : voie, sens, puis ordre de marche ──
  const ordnung = (x, y) => gleisOrdnung(x.gleis ?? "", y.gleis ?? "") || RICHTUNGEN.indexOf(x.richtung) - RICHTUNGEN.indexOf(y.richtung)
    || kmFolge(x, y) || x.folge - y.folge || (x.rang ?? 9) - (y.rang ?? 9) || x.stelle - y.stelle;
  signale.sort(ordnung);
  magnete.sort(ordnung);

  const jeArt = {};
  for (const m of magnete) jeArt[m.art] = (jeArt[m.art] || 0) + 1;
  const zahl = (f) => signale.filter(f).length;
  const material = {
    lf1: zahl((x) => x.signal === "lf1"), lf1Lichter: zahl((x) => x.signal === "lf1" && x.lichter),
    lf2: zahl((x) => x.signal === "lf2"), lf3: zahl((x) => x.signal === "lf3"), lf12: zahl((x) => x.signal === "lf12"),
    richtungspfeile: zahl((x) => x.richtungspfeil), bueTafeln: zahl((x) => x.bue), magnete: jeArt,
    // Une disque par Kennziffer : c'est elle qui se commande.
    jeKennziffer: signale.filter((x) => x.kennziffer != null).reduce((acc, x) => {
      const k = `${x.signal}|${x.kennziffer}`;
      acc[k] = (acc[k] || 0) + 1;
      return acc;
    }, {}),
  };

  const alleKm = [...signale.map((x) => x.km), ...magnete.map((x) => x.km), ...liste.flatMap((e) => (e.fehler ? [] : [e.klein, e.gross]))].filter(istZahl);
  return {
    stellen: liste.map((e) => (e.fehler ? { index: e.index, gleis: e.gleis, fehler: e.fehler } : {
      index: e.index, gleis: e.gleis, kmVon: rund3(e.klein), kmBis: rund3(e.gross), laengeM: Math.round((e.gross - e.klein) * 1000),
      art: e.lf12 ? "lf12" : "lf1_lf2", bremswegM: e.bremsweg, lf1AbstandM: e.abstand,
      richtungen: e.laeufe.map((L) => ({
        richtung: L.richtung, vKmh: L.v, kennziffer: L.kz, seite: L.seite, lf1Km: L.lf1Km, lf2Km: L.lf2Km, lf12Km: L.lf12Km, lf3Km: L.lf3Km,
        beginnKm: rund3(L.anfang), endeKm: rund3(L.ende), verlaengertM: L.verlaengertM, lf1Modus: L.modus, magnete: L.magnete || [],
      })),
    })),
    signale: signale.map(ohneRang),
    magnete: magnete.map(ohneRang),
    hinweise, material,
    kmMin: alleKm.length ? Math.min(...alleKm) : null, kmMax: alleKm.length ? Math.max(...alleKm) : null,
  };
}

/**
 * Une seule Langsamfahrstelle (forme d'origine, gardée pour ses appelants).
 *
 * @param {{gleis?:string, kmVon:any, kmBis:any, vKmh:number, richtungen?:string[],
 *   magnete?:Array<{art:string, bezug:"lf1"|"lf2"|"lf3", versatzM?:number}>}} stelle
 *   versatzM > 0 : dans le sens de marche, après le signal ; < 0 : avant lui.
 *   Les autres champs de lfPlanen() sont admis.
 * @param {object} optionen  `werte` déjà résolus, ou lfBremswegM / lfEndeVersatzM
 * @returns {{gleis:string|null, vKmh:number, kennziffer:number, laengeM:number, bremswegM:number,
 *   richtungen:Array<{richtung:string, lf1Km:number, lf2Km:number, lf3Km:number, magnete:Array}>,
 *   bedarf:{lf1:number, lf2:number, lf3:number, magnete:object},
 *   signale:Array, magneteListe:Array, hinweise:Array, material:object} | {fehler:string}}
 */
export function lfSignalisierung(stelle, optionen = {}) {
  const plan = lfPlanen([stelle], optionen);
  const s = plan.stellen[0];
  if (s.fehler) return { fehler: s.fehler };
  const m = plan.material;
  const bedarfMagnete = {};
  for (const x of plan.magnete) if (x.herkunft === "betra") bedarfMagnete[x.art] = (bedarfMagnete[x.art] || 0) + 1;
  return {
    gleis: s.gleis, vKmh: s.richtungen[0].vKmh, kennziffer: s.richtungen[0].kennziffer, laengeM: s.laengeM, bremswegM: s.bremswegM,
    richtungen: s.richtungen.map((r) => ({ richtung: r.richtung, lf1Km: r.lf1Km, lf2Km: r.lf2Km ?? r.lf12Km, lf3Km: r.lf3Km, magnete: r.magnete })),
    bedarf: { lf1: m.lf1, lf2: m.lf2, lf3: m.lf3, magnete: bedarfMagnete },
    signale: plan.signale, magneteListe: plan.magnete, hinweise: plan.hinweise, material: m,
  };
}

/**
 * Le tableau des signaux et des aimants, ligne par ligne, pour l'écran et
 * pour la feuille : même ordre que la marche du train.
 * @returns {Array<{gleis:string|null, richtung:string, typ:"signal"|"magnet", signal?:string, art?:string, kennziffer:number|null,
 *   km:number|null, seite:string, merkmale:string[], pruefKmh:number|null, bezug:string|null, versatzM:number|null, stelle:number}>}
 */
export function lfZeilen(plan) {
  const zeilen = [
    ...plan.signale.map((x) => ({
      gleis: x.gleis, richtung: x.richtung, typ: "signal", signal: x.signal, kennziffer: x.kennziffer, km: x.km, seite: x.seite,
      merkmale: [x.signal === "lf1" && !x.lichter ? "ohne_lichter" : null, x.richtungspfeil ? "richtungspfeil" : null, x.bue ? "bue" : null,
        x.zweck !== "regel" ? x.zweck : null, x.anordnung && x.anordnung !== "regel" ? x.anordnung : null].filter(Boolean),
      pruefKmh: null, bezug: null, versatzM: null, stelle: x.stelle,
    })),
    ...plan.magnete.map((x) => ({
      gleis: x.gleis, richtung: x.richtung, typ: "magnet", art: x.art, kennziffer: null, km: x.km, seite: x.seite,
      merkmale: [x.herkunft], pruefKmh: x.pruefKmh ?? null, bezug: x.bezug, versatzM: x.versatzM, stelle: x.stelle,
    })),
  ];
  // Tri stable : à km égal, signaux et aimants gardent l'ordre du plan.
  return zeilen.map((z, i) => ({ z, i })).sort((a, b) => gleisOrdnung(a.z.gleis ?? "", b.z.gleis ?? "")
    || RICHTUNGEN.indexOf(a.z.richtung) - RICHTUNGEN.indexOf(b.z.richtung)
    || kmFolge(a.z, b.z) || a.i - b.i).map((x) => x.z);
}
