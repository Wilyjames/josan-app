// ============================================================
//  L'EXCEPTION DU TANKMANAGER — ORDRE DU PROPRIÉTAIRE DU 24.10.2026
//
//  « quand il y a Schicht storniert, Ausfallschicht (bezahlt & unbezahlt)
//    usw… les Mitarbeiter sont sommés de rembourser l'argent du Tank. Mais le
//    Tankmanager peut accorder une exception si le Mitarbeiter est trotzdem
//    allé au Schicht parce qu'il ne savait pas. Mais l'exception est streng
//    dokumentiert et vue par le Geschäftsführung, Teamleiter, Einsatzleiter et
//    QM-Manager. »
//
//  CE QUI EXISTAIT DÉJÀ, ET QUI NE SE RÉÉCRIT PAS. La créance naît toute
//  seule : `rueckzahlungsFaelle` (logic.js) relit le plan à l'adresse
//  `schichtId` de chaque Anfrage dont l'argent est parti, et pose un motif dès
//  que la Schicht est Storniert / Ausfallschicht* / effacée / non exécutée, ou
//  que l'homme n'y est plus planifié. Son cycle `offen → erledigt` vit dans le
//  dépôt depuis le Wortlaut 23.07 (8). Rien de tout cela ne bouge ici.
//
//  CE QUI MANQUAIT ENTIÈREMENT : la porte de sortie. Le module réclamait la
//  TOTALITÉ dans les cinq cas, sans un seul chemin pour dire « celui-là y est
//  quand même allé, il ne savait pas ». Le champ `status:"storniert"` que le
//  filtre de `rueckzahlungsFaelle` écarte laissait croire à un mécanisme
//  d'annulation : aucune porte du code ne l'écrit jamais. C'était un champ
//  mort, pas une exception.
//
//  TROIS CHOIX, ET LEUR RAISON.
//
//  ① UN TROISIÈME TERMINAL, PAS UN REGISTRE À PART. L'exception se pose SUR la
//     créance (`rueckzahlungen[]`, `status:"ausnahme"`), jamais dans une table
//     voisine. Une seconde table aurait fait deux vérités sur le même euro —
//     la leçon de la décision n°7 (une dette dérivée ne se duplique pas,
//     sinon la paie retient deux fois le même argent). Et le filtre `schon` de
//     `rueckzahlungsFaelle` (« tout statut sauf storniert ») absorbe ce
//     terminal SANS UNE LIGNE DE CHANGEMENT : le cas cesse d'être re-signalé
//     parce qu'il est tranché, pas parce qu'on l'a caché.
//
//  ② LE MOTIF EST PFLICHT, COMME PARTOUT AILLEURS DANS LA MAISON. Huit modules
//     portent le même garde — `if (!clean(grund)) throw new Error("Grund ist
//     Pflicht")`. Une exonération muette serait pire qu'un refus muet : elle
//     efface de l'argent dû et ne dit pas pourquoi. `rueckzahlungAnfordern`
//     laisse son motif facultatif (`grund || null`) ; l'exception ne le peut
//     pas — c'est elle que la Geschäftsführung relira six mois plus tard.
//
//  ③ LA KENNUNG EST DÉTERMINISTE (critère I1 du Gate Sweep). `uid()` ne tient
//     l'unicité que par une garde métier annexe (« Rückzahlung bereits
//     angefordert »), qu'une quatrième porte posée un jour sans elle
//     contournerait. Une exception porte donc l'id de l'Anfrage qu'elle
//     exonère — `ausnahme:<anfrageId>` — et s'écrit en UPSERT : un rejeu
//     réseau du même geste réécrit la même ligne, il n'en empile pas une
//     seconde. L'unicité ne dépend plus de personne.
// ============================================================
import { clean } from "../../lib/format.js";
import { darfSchreiben, DISPO_ALLOW } from "../../lib/roles.js"; import { rechtOderStandard, ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { readFromKarte } from "../../lib/schalterKarte.js";

/** KS-04 : INTERRUPTEUR `read_from["kraftstoff:rueckzahlung_ausnahme"] = "ein"`, STANDARD AUS (absent, toute autre
 *  valeur, lecture tombée). AUS = l'app d'aujourd'hui : aucun bouton, aucun registre, la porte refuse.
 *  Une exception accordée n'a AUCUN chemin de retour (question ouverte de la source) : ne pas allumer avant une décision.
 *  Fiche : docs/schalter/kraftstoff-rueckzahlung-ausnahme.md. */
export const AUSNAHME_SCHALTER = "kraftstoff:rueckzahlung_ausnahme";
export const AUSNAHME_AUS_TEXT = "Diese Funktion ist noch nicht freigeschaltet";
export function ausnahmeAn(karte = null) {
  try { return (karte || readFromKarte())[AUSNAHME_SCHALTER] === "ein"; } catch { return false; }
}

/** Le troisième terminal d'une Rückzahlung : « offen » → « erledigt » | « ausnahme ».
 *  Lu par le filtre `schon` de `rueckzahlungsFaelle` exactement comme
 *  « erledigt » — un cas tranché ne se re-signale pas. */
export const AUSNAHME_STATUS = "ausnahme";

/** Le domaine de LECTURE de l'exception, dans la matrice des droits
 *  (`SCHREIB_BEREICHE`, roles.js). Un droit de lire dans une table de droits
 *  d'écriture : même choix que `berichte_lesen`, et pour la même raison — le
 *  tableau des Schreibrechte est la seule matrice que la Geschäftsführung
 *  règle à l'écran ; un second tableau pour un seul domaine serait une
 *  deuxième vérité. */
//  KS-04 (C5) : PAS de domaine neuf. Un domaine de plus dans SCHREIB_BEREICHE fait bouger les bornes de neuf bancs
//  (les 57 / 53 domaines nommés, les matrices des profils) et le catalogue serveur des droits (role_permissions,
//  w4-rechte-einheit) : une migration et des bornes montées pour un seul droit de LIRE. Le registre se lit donc avec
//  `berichte_lesen` (« Berichte lesen », standard master, chefin, teamleiter, qm — exactement les témoins de l'ordre
//  moins l'Einsatzleitung, voie A), plus `kraftstoff` pour celui qui décide. roles.js n'est pas touché.
export const AUSNAHME_EINSICHT = "berichte_lesen";

/** Les profils que le propriétaire nomme (24.10) : ils VOIENT chaque exception,
 *  ils n'en accordent aucune. L'ordre est celui de sa phrase.
 *  `master` n'y est pas : `dispo:master` n'est l'adresse de personne dans ce
 *  code (notifications/logic.js), et son droit de lecture lui vient du
 *  standard du domaine, pas de la cloche. */
//  KS-04 (C5, train 41, VERDICT M5 voie A) : l'Einsatzleitung n'a PAS la vue « fuel » (la borne de vues de
//  qm1-das-fuenfzehnte-profil ne monte pas) ; elle ne peut donc pas ouvrir le registre, et elle n'en reçoit pas
//  la cloche — un avis vers un écran fermé serait un mensonge. ÉCART À L'ORDRE, dit en clair : trois témoins sur quatre.
//  ROLLEN-VRAIS-DROITS (17.11) : les témoins suivent le droit « kraftstoff.ausnahme_zeuge » (neuf, hors catalogue : sans ligne de table = ce standard, dans cet ordre).
export const AUSNAHME_ZEUGE_RECHT = "kraftstoff.ausnahme_zeuge";
export const ausnahmeZeugen = () => [...new Set(Object.values(ROLLE_ZU_DROLE))].filter((d) => rechtOderStandard(AUSNAHME_ZEUGE_RECHT, d, ["chefin", "teamleiter", "qm"]));

/** `ausnahme:<anfrageId>` — la Kennung déterministe (I1). Deux appels du même
 *  geste portent la même, donc écrivent la même ligne. */
export const ausnahmeKennung = (anfrageId) => "ausnahme:" + String(anfrageId || "");

/** Le motif est Pflicht — idiome maison, mot pour mot. */
export function ausnahmeGrundFehler(grund) {
  return clean(grund) ? null : "Grund ist Pflicht";
}

/** La ligne d'exception, dérivée de la créance existante quand il y en a une.
 *  `basis` = la Rückzahlung déjà ouverte pour cette Anfrage (ou null : le
 *  Tankmanager exonère un cas RECONNU que personne n'a encore réclamé — c'est
 *  le chemin normal quand il sait tout de suite que l'homme y est allé).
 *  La créance garde son motif (`grund`, pourquoi l'argent était dû) ;
 *  l'exception porte le sien (`ausnahmeGrund`, pourquoi il ne l'est plus). */
export function ausnahmeEintrag({ basis = null, anfrageId, maId = null, maName = null,
  betrag = 0, forderungGrund = null, grund, wer = null, jetzt = null } = {}) {
  const t = jetzt || new Date().toISOString();
  const b = basis || {};
  return {
    ...b,
    id: ausnahmeKennung(anfrageId),
    anfrageId,
    maId: b.maId || maId || null,
    maName: b.maName || maName || null,
    betrag: Math.round((+(b.betrag != null ? b.betrag : betrag) || 0) * 100) / 100,
    grund: b.grund || forderungGrund || null,
    status: AUSNAHME_STATUS,
    ausnahmeGrund: clean(grund),
    // Un rejeu ne redate pas une décision déjà prise.
    ausnahmeAm: b.ausnahmeAm || t,
    ausnahmeWer: b.ausnahmeWer || wer || null,
    createdAt: b.createdAt || t,
  };
}

/** La créance ouverte (ou l'exception déjà posée) pour cette Anfrage. C'est
 *  elle que l'exception reprend, pour ne pas laisser une réclamation ouverte
 *  derrière une exonération accordée. */
export function ausnahmeBasis(rueckzahlungen, anfrageId) {
  return (rueckzahlungen || []).find((r) => r && r.anfrageId === anfrageId
    && (r.status === "offen" || r.status === AUSNAHME_STATUS)) || null;
}

/** L'UPSERT par Kennung déterministe : la ligne de `neu.id` est remplacée si
 *  elle existe, et celle que l'exception reprend (une créance `offen` née d'un
 *  `uid()`) disparaît DANS LE MÊME MOUVEMENT — jamais une exonération accordée
 *  au-dessus d'une réclamation restée ouverte. */
export function ausnahmeSetzen(rueckzahlungen, neu, basis = null) {
  const liste = (rueckzahlungen || []).filter((r) => r
    && r.id !== neu.id && !(basis && r.id === basis.id));
  return [...liste, neu];
}

/** Le registre, tel que les quatre profils le lisent — le plus récent d'abord. */
export function ausnahmen(rueckzahlungen) {
  return (rueckzahlungen || []).filter((r) => r && r.status === AUSNAHME_STATUS)
    .sort((a, b) => String(b.ausnahmeAm || "").localeCompare(String(a.ausnahmeAm || "")));
}

/** DÉCIDER : le seul Tankmanager (et les deux profils que le standard du
 *  domaine `kraftstoff` porte depuis la décision du 08.08 — la
 *  Geschäftsführung devait pouvoir répondre un jour d'absence). Même porte que
 *  réclamer et que solder : qui peut réclamer peut exonérer, et les séparer
 *  obligerait la maison à se donner un second droit pour un geste plus petit
 *  (la raison écrite au domaine `nichtkonformitaet_massnahme`). */
export const darfAusnahmeGewaehren = (drole, schreibRechte) =>
  darfSchreiben("kraftstoff", drole, schreibRechte);

/** VOIR : les profils nommés, plus le Tankmanager qui décide. */
export const darfAusnahmeSehen = (drole, schreibRechte) =>
  darfSchreiben(AUSNAHME_EINSICHT, drole, schreibRechte) || darfAusnahmeGewaehren(drole, schreibRechte);

/** KS-04 · correctif 15.11 (relecture paie NON) : une créance déjà TERMINÉE autrement — « erledigt »
 *  (« mit Lohn aufgerechnet », Lohnzeile « bestaetigt », ou « zurückgezahlt ») — ferme la porte de l'exception.
 *  Sinon une même Anfrage aurait deux terminaux : l'argent retenu sur la paie, et « Keine Rückzahlung nötig ».
 *  Seule « ausnahme » (le rejeu du même geste) et « offen » (reprise) restent admises. */
export const AUSNAHME_ERLEDIGT_TEXT = "Rückzahlung bereits erledigt — eine Ausnahme ist nicht mehr möglich";
export function ausnahmeNachAbschluss(rueckzahlungen, anfrageId) {
  return (rueckzahlungen || []).find((r) => r && r.anfrageId === anfrageId
    && r.status !== "offen" && r.status !== AUSNAHME_STATUS && r.status !== "storniert") || null;
}

// ============================================================
//  M9 (02.12.2026) — LE RETOUR DE L'EXCEPTION (« Ausnahme zurücknehmen »), demande de M3 pour la propriétaire : l'interrupteur
//  ne s'allumait pas, car une exception accordée n'avait AUCUN chemin de retour (rueckzahlungWiederOeffnen n'accepte que
//  « erledigt »). Même cercle que pour accorder (domaine `kraftstoff` : master, chefin, kraftstoff), motif Pflicht ; la créance
//  revient à « offen » si elle n'est ni soldée ni retenue sur la paie. Le geste n'écrit AUCUNE ligne de paie : la créance
//  rouverte suit le chemin ordinaire (réclamer, solder, retenue décidée par le Lohn). Sous la même clé (AUS : la porte refuse).
//  Fiche : docs/schalter/kraftstoff-rueckzahlung-ausnahme.md (section « Zurücknehmen »).
// ============================================================

/** Les CLOCHES de l'exception et de son retour : un droit à part (`kraftstoff.ausnahme_glocke`, hors catalogue : sans ligne
 *  de table = ce standard) — les témoins, plus l'Einsatzleitung (demande M3, 02.12), en témoin. Un profil sans la vue
 *  « fuel » (l'Einsatzleitung) reçoit une cloche SANS cible d'écran : un lien vers un écran fermé serait un mensonge. */
export const AUSNAHME_GLOCKE_RECHT = "kraftstoff.ausnahme_glocke";
export const ausnahmeGlockenZeugen = () => [...new Set(Object.values(ROLLE_ZU_DROLE))]
  .filter((d) => rechtOderStandard(AUSNAHME_GLOCKE_RECHT, d, ["chefin", "teamleiter", "qm", "einsatzleiter"]));
export const ausnahmeGlockeZiel = (drolle) => ((DISPO_ALLOW[drolle] || []).includes("fuel") ? { view: "fuel" } : null);

export const AUSNAHME_ZURUECK_NUR_TEXT = "Nur eine genehmigte Ausnahme wird zurückgenommen";
export const AUSNAHME_ZURUECK_ABGESCHLOSSEN_TEXT = "Rückzahlung bereits erledigt oder mit dem Lohn verrechnet — die Ausnahme bleibt";

/** Refus, ou null. `alt` = la ligne d'exception ; `S` = le magasin. Ni soldée ni retenue : aucune autre créance de la même
 *  Anfrage close autrement, aucune ligne de paie qui la vise (hors « storniert »). */
export function ausnahmeZurueckFehler(S, alt) {
  if (!alt || alt.status !== AUSNAHME_STATUS) return AUSNAHME_ZURUECK_NUR_TEXT + (alt ? " (Status " + alt.status + ")" : "");
  if (alt.lohnabzugId || alt.erledigtAm) return AUSNAHME_ZURUECK_ABGESCHLOSSEN_TEXT;
  const rz = (S && S.rueckzahlungen) || [];
  if (rz.some((r) => r && r.id !== alt.id && r.anfrageId === alt.anfrageId && r.status === "offen")) return "Rückzahlung bereits angefordert";
  if (rz.some((r) => r && r.id !== alt.id && r.anfrageId === alt.anfrageId && r.status !== "storniert")) return AUSNAHME_ZURUECK_ABGESCHLOSSEN_TEXT;
  if (((S && S.lohnabzuege) || []).some((l) => l && l.status !== "storniert" && (l.rueckzahlungId === alt.id || (alt.anfrageId && l.anfrageId === alt.anfrageId))))
    return AUSNAHME_ZURUECK_ABGESCHLOSSEN_TEXT;
  return null;
}

/** La ligne après le retour : « offen » de nouveau, même Kennung (une exception reposée réécrira la même ligne, I1) ;
 *  la décision effacée reste lisible dans `revisionen` (qui, quand, pourquoi accordée — et pourquoi reprise). */
export function ausnahmeZurueckEintrag(alt, { grund, wer = null, jetzt = null } = {}) {
  const t = jetzt || new Date().toISOString();
  const revision = { id: "ausnahme-zurueck:" + alt.id + ":" + t, aktion: "ausnahme_zurueckgenommen", vorher: AUSNAHME_STATUS, nachher: "offen",
    grund: clean(grund), akteur: wer || null, ausnahmeGrundAlt: alt.ausnahmeGrund || null, ausnahmeAmAlt: alt.ausnahmeAm || null,
    ausnahmeWerAlt: alt.ausnahmeWer || null, ts: t };
  return { ...alt, status: "offen", ausnahmeGrund: null, ausnahmeAm: null, ausnahmeWer: null,
    revisionen: [...(alt.revisionen || []), revision] };
}
