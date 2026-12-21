// ============================================================
//  ZWILLING · M10 LOT T15 (04.12.2026) — LES RÈGLES RESTÉES AU NAVIGATEUR (trou T15 de l'audit du concept).
//
//  Le lot T4+T5 a porté au serveur les gardiens TÜV 60, permis 60, ADAC, fin de location et Mindestbestand. Restaient
//  onze liens dont la source est une RÈGLE DE LA FILE (`regel:…`), calculée dans le navigateur seulement : S14, S15,
//  S16, S22, S26, S27, S54, S57, S70, S80, S90. Kraftstoff, LN et argent restent exclus (décision du lot).
//
//  CE QUE CE FICHIER LIVRE (fichier NEUF ; aucun fichier existant ne l'importe à la livraison) :
//   · UN lien neuf, S103, derrière SA clé serveur `fuhrpark:fuehrerschein_d2_1204` : le permis d'un Mitarbeiter qui
//     expire (fait D2 `fuehrerschein:laeuft_ab`, migration 20261204201300, groupe « fuehrerschein ») démarre l'Ablauf
//     « fuehrerschein_kontrolle ». C'est le JUMEAU SERVEUR du lien S54 (comme S96 l'est de S50) : S54 reste au
//     navigateur (il a besoin du plan : « Führerschein eines eingeplanten Fahrers ») ; S103 n'a besoin que de la
//     carte des permis que le serveur juge déjà (_fz_fs_karte). Clé AUS : le lien n'existe pas.
//   · les trois accroches PURES que l'appelant compose (edge : la carte read_from ; app : `schalterAn`) :
//     `t15Schalter`, `drahtKatalogT15`, `t15Gruppen`. Tout AUS : elles rendent LE MÊME OBJET qu'hier (aucune copie).
//   · `T15_NICHT_PORTIERT` : pour chacun des onze liens, POURQUOI il n'est pas porté tel quel (banc : la liste suit
//     le catalogue). Aucun n'a de clé : rien n'est livré pour eux, rien ne peut sonner.
//
//  S103 NE PEUT SONNER QU'APRÈS : ① la migration 20261204201300 ; ② les accroches d'une ligne dans la fonction edge
//  netz-vorschlaege et dans l'écran « Verbindungen » (fichiers hors du périmètre du lot : demandées à l'intégration,
//  lignes exactes dans docs/schalter/fuhrpark-fuehrerschein-d2-1204.md) ; ③ la clé AN ; ④ le « Ja » de la Leitung.
//  Tant que ② manque, la clé RESTE AUS.
//
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge. Aucun nom de personne. Aucune donnée de paie.
// ============================================================

/** La clé serveur du lien (read_from). Seul « an » allume. */
export const DRAHT_T15_SCHALTER = Object.freeze({ S103: "fuhrpark:fuehrerschein_d2_1204" });
/** Le groupe D2 (public.tagesbericht_netz_ereignisse_fuehrerschein, 20261204201300) et son fait. */
export const NETZ_EREIGNIS_GRUPPE_T15 = "fuehrerschein";
export const T15_FAKT = "fuehrerschein:laeuft_ab";

/** Le lien neuf. Aucune marque `schutz` (ni paie ni argent), comme S54 ; « offen » tant que la Leitung n'a pas dit
 *  « Ja » (tagesbericht_draht_entscheiden) ; le niveau vient du classement du serveur (un lien neuf : 1 au plus). */
export const DRAHT_T15_1204 = Object.freeze([
  Object.freeze({ id: "S103", von: `ereignis:${T15_FAKT}`, nach: "fuehrerschein_kontrolle", wirkung: "startet",
    wenn: "Führerschein eines Mitarbeiters läuft in den nächsten 30 Tagen ab (oder ist seit höchstens 30 Tagen abgelaufen) (M10 T15 04.12 ; Schalter fuhrpark:fuehrerschein_d2_1204)" }),
]);

/** Le fait que ce lot fournit au serveur (même forme que FEHLENDE_SIGNALE de drahtVorschlaege.js, non réécrit). */
export const T15_FEHLENDES_SIGNAL = Object.freeze({ von: `ereignis:${T15_FAKT}`,
  fehlt: "Ablauf des Führerscheins als Fakt für den Server (die Regel S54 prüft nur die App, und nur eingeplante Fahrer)",
  geliefert: Object.freeze({ migration: "20261204201300", schalter: DRAHT_T15_SCHALTER.S103 }) });

/**
 * { <clé>: true|false }. `lesen` : la carte read_from (edge : un objet, seul "an" allume) OU un lecteur
 * (app : (k) => schalterAn(k) === true). Absent, illisible, toute erreur : AUS.
 */
export function t15Schalter(lesen) {
  return Object.freeze(Object.fromEntries(Object.values(DRAHT_T15_SCHALTER).map((k) => {
    try {
      if (typeof lesen === "function") return [k, lesen(k) === true];
      return [k, !!lesen && typeof lesen === "object" && !Array.isArray(lesen) && lesen[k] === "an"];
    } catch { return [k, false]; }
  })));
}
const an = (t15) => (t15 && typeof t15 === "object" ? DRAHT_T15_1204.filter((d) => t15[DRAHT_T15_SCHALTER[d.id]] === true) : []);

/** Le catalogue `basis` (drahtKatalog(…)) plus, À LA FIN, les liens T15 dont la clé est AN. Tout AUS : `basis`, le
 *  même objet. Un id déjà présent n'est jamais ajouté une seconde fois. */
export function drahtKatalogT15(basis, t15 = null) {
  const neu = an(t15);
  if (!neu.length || !Array.isArray(basis)) return basis;
  const da = new Set(basis.map((d) => d && d.id));
  const dazu = neu.filter((d) => !da.has(d.id));
  return dazu.length ? Object.freeze([...basis, ...dazu]) : basis;
}

/** Les groupes D2 à appeler : `gruppen` (netzEreignisGruppen(…)) plus « fuehrerschein » APRÈS ceux d'hier quand la
 *  clé est AN. AUS : `gruppen`, le même objet (mêmes appels, même ordre qu'hier). */
export function t15Gruppen(gruppen, t15 = null) {
  if (!an(t15).length || !Array.isArray(gruppen) || gruppen.includes(NETZ_EREIGNIS_GRUPPE_T15)) return gruppen;
  return Object.freeze([...gruppen, NETZ_EREIGNIS_GRUPPE_T15]);
}

/** Le lien T15 d'id `id` si sa clé est AN, sinon undefined (pour les textes de l'écran des propositions). */
export function t15Draht(id, t15 = null) {
  return an(t15).find((d) => d.id === id);
}

/** Le texte d'un fait `fuehrerschein:laeuft_ab`, objet « <maId>.<AAAAMMJJ> » : l'id d'app et le jour SEULEMENT
 *  (jamais un nom). Autre fait ou autre forme : null. */
export function t15FristText(typ, objekt) {
  if (typ !== T15_FAKT || typeof objekt !== "string") return null;
  const m = /^([A-Za-z0-9_.-]{1,71})\.(\d{4})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/.exec(objekt);
  return m ? Object.freeze({ anlass: `Mitarbeiter ${m[1]}`, ereignis: `Führerschein gültig bis ${m[4]}.${m[3]}.${m[2]}` }) : null;
}

// ------------------------------------------------------------
//  LES ONZE LIENS DU TROU T15 — pourquoi aucun n'est porté tel quel au serveur.
//  `grund` : « plan »    = la règle croise le PLAN (Schichten, Einsätze) : le serveur du Netz ne lit pas le plan, et
//                          « Plansperre : ne rien changer » ; son juge est du JavaScript du navigateur ;
//            « juge »    = le juge existe seulement en JavaScript (chaîne de versions, pièces, qualifications) : le
//                          réécrire en SQL ferait DEUX juges (règle fixe : le réseau appelle les juges, il ne les
//                          réécrit pas) ;
//            « doublon » = le fait arrive déjà au serveur par un autre lien : un second déclencheur ferait deux
//                          dossiers (règle de câblage 1 : un fait = UN déclencheur) ;
//            « jumeau »  = un jumeau serveur est livré ici (`zwilling`), la règle elle-même reste au navigateur.
//  Aucun de ces liens ne reçoit de clé : rien n'est livré pour eux, rien ne peut sonner — la file du navigateur
//  continue de les montrer, comme hier.
// ------------------------------------------------------------
const n = (id, von, nach, grund, warum, extra = {}) => Object.freeze({ id, von, nach, grund, warum, ...extra });
export const T15_NICHT_PORTIERT = Object.freeze([
  n("S14", "regel:nachweis_laeuft_ab", "nachweis_ablauf", "doublon",
    "Le renouvellement d'un Nachweis arrive au serveur par la Kette (S17, kette:erneuerung_nachweis, lot T2) ; la règle lit en plus les qualifications et les pièces du Stamm, que le Netz ne lit pas."),
  n("S15", "regel:pflicht_vor_einsatz", "nachweis_ablauf", "plan",
    "Pflicht VOR Einsatz : croise les Einsätze du plan et la couverture des pièces (lib/pflichten/deckung.js) ; juge JavaScript, plan non lu par le serveur du Netz."),
  n("S16", "regel:ma_nicht_planbar", "nachweis_ablauf", "juge",
    "« nicht planbar » est jugé en JavaScript sur le Stamm, les pièces, leurs types et les fonctions (verwaltung/radarSchale.js) ; le Stamm porte aussi la paie : aucune lecture serveur n'en est faite ici."),
  n("S22", "regel:schicht_problem", "problem_baustelle", "plan",
    "Les Schichten au statut « Problem » de la semaine OUVERTE dans le navigateur (lib/woche.js) : une lecture du plan."),
  n("S26", "regel:kontrolle_offen", "qualitaet_baustelle", "juge",
    "La source est un NOMBRE (lib/smart/qmQuellen.js) tiré de la chaîne des versions des documents de contrôle : aucun objet à nommer, et le juge des versions n'existe qu'en JavaScript."),
  n("S27", "regel:nk_bewertung_offen", "nichtkonformitaet", "doublon",
    "Chaque Abweichung neuve sonne déjà au QM par le serveur (cloche nichtkonformitaet_qm_neu) et démarre le même Ablauf par S28 : un second lien ferait deux dossiers pour le même cas."),
  n("S54", "regel:fuehrerschein_laeuft_ab", "fuehrerschein_kontrolle", "jumeau",
    "La règle vise le Fahrer EINGEPLANT (plan × attribution × permis) et reste au navigateur ; son jumeau serveur S103 lit la seule carte des permis.", { zwilling: "S103" }),
  n("S57", "regel:fahrzeug_bedarf", "fahrzeug_nehmen", "plan",
    "Besoin de véhicule = Einsätze du plan × attributions × permis (fuhrpark/planBedarf.js) : une lecture du plan."),
  n("S70", "regel:fahrt_nach_planaenderung", "fahrgemeinschaft_ausfall", "plan",
    "Trajet devenu faux après un changement de plan (fahrgemeinschaft/menue.js) : plan × covoiturages."),
  n("S80", "regel:material_nicht_bereit", "material_verlust", "plan",
    "Matériel non prêt = besoin du plan × stock, plus les Meldungen « nicht erhalten » (material/nichterhalten.js) : une lecture du plan."),
  n("S90", "regel:unterkunft_fehlt", "unterkunft", "plan",
    "Logement manquant = Einsätze du plan × logements × règles de distance (unterkunft/menue.js) : une lecture du plan."),
]);
