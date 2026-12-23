// ============================================================
//  PROJEKTIERUNG · LE DOSSIER (calcul pur)
//
//  Source : docs/KONZEPT-PROJEKTIERUNG-2026-11-16.md, section 8.
//  Un dossier = un Sicherungsplan lu, les corrections saisies par le
//  planificateur, les alertes acquittées, et l'état :
//
//      entwurf → zur_pruefung → geprueft → exportiert
//
//  Trois règles, toutes tirées du formulaire ou des plans lus :
//    · « Die Person, die die Planung durchführt, darf nicht die Planprüfung
//      durchführen » (Vordruck 132.0118V10) : le Planer ne se contrôle pas ;
//    · ce qui a été contrôlé est ce qui sort : le calcul est figé au contrôle,
//      et toute correction ensuite renvoie en entwurf, version suivante ;
//    · une valeur que le PDF ne donne pas n'est jamais devinée : le
//      planificateur la saisit, et la saisie garde son auteur et son heure.
//
//  Le calcul n'est PAS rangé dans le dossier tant qu'il n'est pas contrôlé :
//  il se refait de (plan lu + corrections + réglages), pour ne jamais montrer
//  un chiffre périmé.
//
//  LES GESTES DU CYCLE DE VIE (16.11.2026, « pousser les fonctionnalités ») :
//    · `quittungZuruecknehmen`  une alerte acquittée par erreur se rouvre, en
//                               entwurf seulement ; le fil garde qui et quand ;
//    · `zurueckInEntwurf`       un dossier « zur Prüfung » revient en entwurf
//                               avec un motif (le Prüfer refuse, ou le Planer
//                               le reprend) ; la version ne change pas ;
//    · `neueVersion`            un dossier contrôlé se rouvre en version
//                               suivante ; la version contrôlée reste dans
//                               `versionen`, figée, lisible par `versionLesen` ;
//    · `planende`               les quatre yeux : quiconque a planifié depuis
//                               le dernier contrôle ne contrôle pas ;
//    · `neueLesungUebernehmen`  le même Sicherungsplan relu (nouveau PDF, même
//                               numéro) : un dossier NEUF reprend ce qui vise
//                               encore la même chose, et nomme le reste ;
//    · `alsVorlageUebernehmen`  un dossier sert de modèle au plan voisin : les
//                               réglages passent, ni saisies ni acquittements ;
//    · `zeichnungenSetzen`      le dessin laisse lui aussi sa ligne au fil.
//  Tous rendent `{ dossier }` ou `{ fehler }`, sans rien muter.
// ============================================================
import { blattGleise, erkannteWerte, ohneFaProjektierung, planen } from "./logic.js";
import { faNurAbschnitt1An } from "./schalter.js";
import { PARAMETER_WEITERE, regelwerkWeitere } from "./weitereProjektierungen.js";
import { PARAMETER, regelwerk } from "./regelwerk.js";
import { prueflisteAuswerten } from "./pruefliste.js";
import { BEDARF_HINWEIS_ART } from "./hinweisTextBedarf.js";
import { STATUS_VOLLSTAENDIG } from "./ausgabeStatus.js"; import { berlinTag } from "../../lib/dates.js";

export const ZUSTAND = Object.freeze({ ENTWURF: "entwurf", ZUR_PRUEFUNG: "zur_pruefung", GEPRUEFT: "geprueft", EXPORTIERT: "exportiert" });

/** Ce qui empêche de sortir une feuille : à corriger, pas à acquitter. */
const SPERREND = new Set([
  "kein_sicherungsplan", "massnahme_kaestchen_unklar", "kaestchen_unklar", "mehrere_massnahmen_angekreuzt", "keine_massnahme_angekreuzt", "geschwindigkeit_2_9_fehlt",
  "geschwindigkeit_fehlt", "geschwindigkeit_ueber_grenze", "km_fehlt", "sicherheitsfrist_fehlt",
  "ngl_massnahme_ohne_regel", "agl_massnahme_ohne_regel", "gleisart_unbekannt",
  // Ce qui manque pour calculer, ou ce que le module ne sait pas calculer.
  "raeumzeit_fehlt", "einschaltung_waehlen", "parameter_ausserhalb_regel", "besondere_massnahme_2_13",
  "agl_2_beide_unterkaestchen", "persoenliches_warngeraet_nicht_zugelassen",
  "la_geschwindigkeit_ueber_tabelle", "frist_ausserhalb_tabelle",
  // Le système posé : une limite dépassée, ou un système qui ne convient pas.
  "system_profil_unbekannt", "system_abstand_fehlt", "system_nicht_fuer_einschaltung", "warnbereich_ueber_systemgrenze",
  "warngeber_ueber_systemgrenze", "einschaltstellen_ueber_systemgrenze", "detektor_geschwindigkeit_ueberschritten",
  "kabel_ueber_systemgrenze", "pegel_106_nicht_bei_katastermaschinen",
  // 2.12 éteint des chaînes : 3.6 attend le texte du planificateur.
  "warnbereichsgrenzen_kennzeichnung_fehlt",
  // Les autres Projektierungen : ce qu'une règle officielle exclut.
  "absperrposten_agl_nicht_gesperrt", "absperrposten_gleisbereich_unter_2_50", "fa_abstand_unter_1_90", "fa_gbm_gleisabstand_unter_5",
  "fa_holm_ueber_3_20", "fa_oeffnung_ausserhalb", "geschwindigkeit_ueber_280", "innenposten_mehr_als_einer", "zwischenposten_mehr_als_einer",
  "tunnel_ohne_nischen_agl_sperren", "tunnel_ohne_nischen_ngl_ueber_120", "tunnel_sfs_agl_sperren", "tunnel_sfs_ngl_ueber_160",
  "nennspannung_ueber_110", "arbeitsstelle_ausserhalb_schaltabschnitt", "erdung_ausserhalb_schaltabschnitt",
  "kleingruppe_mehr_als_drei", "kleingruppe_raeumzeit_ueber_5", "kleingruppe_ueber_200",
  // La liste de contrôle du Prüfer (pruefliste.js) : un écart grave, une donnée qui manque.
  "pruefliste_abweichung_sperrend", "pruefliste_angabe_fehlt_sperrend",
]);
/** Ce qui se lit sans rien demander. */
const NUR_INFO = new Set([
  "mehrere_blaetter_schutzgleis_nennen", "ausgabe_unbekannt", "fa_element_fehlt",
  "system_ohne_grenzen_geprueft", "systemgrenze_nicht_belegt", "profil_widerspruch_quellen", "atws_planung_handeinschaltung",
  "warngeber_aufstellregel_mehr", "ketten_ausschaltung_vorgesehen",
  // Rappels : la Betra décide, le module ne fait que calculer ou proposer.
  "weg_gleisquerung_frist_20", "sh2_aufstellung_nach_betra", "sh2_sperrgrenzen_aus_betra", "sh2_bahnhof_grenze_festlegen",
  "sh2_ausserhalb_tunnel", "el6_standort_nach_betra", "posten_wandern_mit", "posten_sicht_fehlt",
  // 16.11.2026 : le schéma tronqué, les autres comptages des Warngeber, une valeur de feuille
  // saisie à la main (elle se voit), la liste de contrôle pas encore lue.
  "schema_gleisbild_gekuerzt", "warngeber_hausregel_anders", "warngeber_andere_zaehlungen", "warngeber_wie_blaetter", "blatt_wert_eingegeben",
  "pruefliste_nicht_gelesen", "pruefliste_pruefer_offen",
  // Le besoin en matériel (bedarf.js) : ce que son tableau marque « info ».
  ...Object.keys(BEDARF_HINWEIS_ART).filter((c) => BEDARF_HINWEIS_ART[c] === "info"),
]);

export const HINWEIS_ART = Object.freeze({ SPERREND: "sperrend", ZU_QUITTIEREN: "zu_quittieren", INFO: "info" });

export function hinweisArt(code) {
  if (SPERREND.has(code)) return HINWEIS_ART.SPERREND;
  if (NUR_INFO.has(code)) return HINWEIS_ART.INFO;
  return HINWEIS_ART.ZU_QUITTIEREN;
}

/** L'identité d'une alerte : son code et ce qu'elle vise. */
export const hinweisSchluessel = (h) => [h.code, h.gleis || h.abschnitt || h.name || h.maschine || (h.km != null ? String(h.km) : "")].join("|")
  // Deux limites non documentées de la même feuille restent deux alertes.
  + (typeof h.feld === "string" && h.feld ? `|${h.feld}` : "")
  // Même code, même cible, autre contenu (planen(), logic.js) : chacune sa clé, donc son acquittement.
  + (h.inhalt ? `|${h.inhalt}` : "");

/** Les champs d'une voie que le planificateur peut saisir quand le PDF ne les donne pas. */
export const KORREKTUR_FELDER = Object.freeze(["vArbeitKmh", "vZulKmh", "kmVon", "kmBis", "massnahme", "raeumzeitS"]);
/** Les réglages d'un dossier. */
/** Les réglages d'un dossier : le sens du plan, le déclenchement quand la
 *  BzS laisse le choix, et tout paramètre du jeu de règles. */
/** Ce que le planificateur dit du chantier et que le SiPla ne porte pas : le
 *  système posé (systeme.js), le texte de 3.6, et les données des autres
 *  Projektierungen (weitereProjektierungen.js).
 *
 *  AJOUTER UN CHAMP (la liste est faite pour grandir) :
 *    1. son nom ici, dans DOSSIER_ANGABEN — `optionSetzen` l'accepte alors,
 *       et il se range dans `dossier.optionen` (aucune clef de stockage neuve) ;
 *    2. ce qu'il vise, dans ANGABE_BEZUG plus bas : c'est ce qui décide s'il
 *       passe d'une lecture du plan à la suivante (`neueLesungUebernehmen`) ou
 *       d'un dossier modèle au plan voisin (`alsVorlageUebernehmen`). Sans
 *       ligne dans ANGABE_BEZUG, le champ ne passe que si le plan lu est
 *       resté le même en entier (le choix prudent) ;
 *    3. son libellé d'écran dans ANGABE_WORT (hinweisTextDossier.js), pour la
 *       comparaison de versions et la liste de ce qui a été repris.
 *  Un nom ne doit être ni un paramètre de regelwerk.js ni de
 *  weitereProjektierungen.js (le banc bereich.test.js le vérifie). */
/** Les champs des autres chantiers du module (16.11.2026) : chacun est UN objet
 *  libre (ou un tableau), écrit en entier par `optionSetzen` — le fichier qui
 *  s'en sert en connaît la forme, le dossier ne fait que le garder. `undefined`
 *  (ou `null`) l'efface ; autre chose qu'un objet est refusé (`wert_ungueltig`),
 *  un objet trop lourd aussi (`wert_zu_gross`, ANGABE_FREI_MAX_ZEICHEN). Comme
 *  tout réglage, il laisse sa ligne au fil et rouvre un dossier déjà remis. */
export const DOSSIER_ANGABEN_FREI = Object.freeze([
  "betra", "aufbau", "akustik", "lf", "kalkulation", "pruefliste", "sonder", "fa", "bedarf", "handschalter",
  "wochenplan", "einweisung", "streckenband", "austausch", "manuell", "faAbschnitt1", "lfAbschnitt1",
]);
/** Borne d'un champ libre, en caractères JSON : de quoi porter des listes de
 *  travail, pas un fichier (le dossier entier est borné à 200 000 par repository.js). */
export const ANGABE_FREI_MAX_ZEICHEN = 20000;
export const DOSSIER_ANGABEN = Object.freeze([
  "systemProfil", "systemDetektor", "zentraleKm", "ausschaltstellen", "katastermaschine", "kennzeichnung36",
  "gleisWerte", "versicherte", "posten", "faOeffnungen", "sperrung", "tunnel", "oberleitung", "ort", "blattWerte",
  ...DOSSIER_ANGABEN_FREI,
]);
export const OPTION_FELDER = Object.freeze([
  "planKmAbsteigend", "einschaltungWahl", ...Object.keys(PARAMETER), ...Object.keys(PARAMETER_WEITERE), ...DOSSIER_ANGABEN,
]);

/** Le plan lu, avec les valeurs saisies posées dessus. Les alertes de lecture
 *  qu'une saisie a levées disparaissent ; le plan lu n'est jamais modifié. */
export function modellMitKorrekturen(modell, korrekturen = {}) {
  const behoben = new Set();
  const gleise = modell.gleise.map((g) => {
    const k = korrekturen[`${g.art}${g.nr}`];
    if (!k) return g;
    const neu = { ...g };
    for (const feld of KORREKTUR_FELDER) {
      if (k[feld] == null || k[feld].wert == null) continue;
      neu[feld] = k[feld].wert;
      if (feld === "vArbeitKmh") behoben.add(`geschwindigkeit_2_9_fehlt|${g.art}${g.nr}`);
      if (feld === "kmVon" || feld === "kmBis") { behoben.add(`km_fehlt|${g.art}${g.nr}`); behoben.add(`km_aus_abschnitt_1|${g.art}${g.nr}`); }
      if (feld === "massnahme") { behoben.add(`keine_massnahme_angekreuzt|${g.art}${g.nr}`); behoben.add(`mehrere_massnahmen_angekreuzt|${g.art}${g.nr}`); behoben.add(`massnahme_kaestchen_unklar|${g.art}${g.nr}`); }
    }
    return neu;
  });
  return { ...modell, gleise, hinweise: (modell.hinweise || []).filter((h) => !behoben.has(hinweisSchluessel(h))) };
}

/** Le calcul du dossier : figé s'il est contrôlé, refait sinon. */
export function planVon(dossier, optionen = {}) {
  // Clé projektierung:fa_nur_abschnitt1 : la Feste Absperrung ne se projette pas — ni dans un calcul refait, ni dans un calcul figé d'avant.
  const ohneFa = faNurAbschnitt1An() ? ohneFaProjektierung : (plan) => plan;
  if (dossier.gepruefterPlan && (dossier.zustand === ZUSTAND.GEPRUEFT || dossier.zustand === ZUSTAND.EXPORTIERT)) return ohneFa(dossier.gepruefterPlan);
  return ohneFa(planen(modellMitKorrekturen(dossier.modell, dossier.korrekturen), { ...optionen, ...dossier.optionen }));
}

/** Les alertes du dossier, chacune avec son espèce et son acquittement. */
export function hinweiseVon(dossier, optionen) {
  const quittiert = dossier.quittiert || {};
  return [...planVon(dossier, optionen).hinweise, ...uebernahmeHinweise(dossier)].map((h) => {
    const schluessel = hinweisSchluessel(h);
    return { ...h, schluessel, art: hinweisArt(h.code), quittiert: quittiert[schluessel] || null };
  });
}

/** Une personne est son nom (l'app n'a pas d'autre identité ici) : « anna  planer » et « Anna Planer » sont la même. */
export const personSchluessel = (p) => String((p && typeof p === "object" ? p.id : p) ?? "").normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("de-DE");
export const gleichePerson = (a, b) => personSchluessel(a) !== "" && personSchluessel(a) === personSchluessel(b);
const wer = (akteur) => (akteur && akteur.id ? { id: String(akteur.id), name: akteur.name || "" } : null);
// Le fil du DOSSIER, pas le Verlauf de la maison : ces gestes vivent dans le
// dossier et l'écran du parcours les nomme (DossierAblauf.jsx). Le nom évite
// `fadenMit(…)`, qui est dans la maison une porte d'écriture du Verlauf.
const fadenMit = (dossier, aktion, akteur, zeit, mehr = {}) => [...(dossier.spur || []), { aktion, von: wer(akteur), zeit, version: dossier.version, ...mehr }];

/**
 * Un dossier neuf, à partir d'un plan lu.
 * @param {object} p  { id, modell, datei:{name, sha256}, akteur:{id,name}, zeit }
 */
export function dossierAnlegen({ id, modell, datei, akteur, zeit }) {
  if (!modell || !modell.kopf || !modell.kopf.nummer) return { fehler: "kein_sicherungsplan" };
  if (!wer(akteur)) return { fehler: "akteur_fehlt" };
  const dossier = {
    id, nummer: modell.kopf.nummer, zustand: ZUSTAND.ENTWURF, version: 1,
    modell, korrekturen: {}, optionen: {}, quittiert: {},
    datei: datei ? { name: datei.name || "", sha256: datei.sha256 || "" } : null,
    planer: wer(akteur), pruefer: null, gepruefterPlan: null, angelegt: zeit, geaendert: zeit, spur: [],
  };
  dossier.spur = fadenMit(dossier, "angelegt", akteur, zeit);
  return { dossier };
}

/** Toute modification d'un dossier déjà envoyé ou contrôlé le renvoie en
 *  entwurf, version suivante : le contrôle précédent ne vaut plus. */
function geoeffnet(dossier, akteur, zeit) {
  if (dossier.zustand === ZUSTAND.ENTWURF) return dossier;
  const neu = { ...dossier, zustand: ZUSTAND.ENTWURF, version: dossier.version + 1, pruefer: null, gepruefterPlan: null };
  // Ce qui a été contrôlé ne se perd pas : la version contrôlée reste lisible.
  if (istKontrolliert(dossier)) { neu.versionen = archivMit(dossier, akteur, zeit, null); unterschriftenNeu(neu); }
  neu.spur = fadenMit(neu, "wieder_geoeffnet", akteur, zeit, { aus: dossier.zustand });
  return neu;
}

/** Saisit une valeur que le PDF ne donne pas (ou donne mal). `wert` null retire la saisie. */
export function korrigieren(dossier, { gleis, feld, wert, akteur, zeit }) {
  if (!wer(akteur)) return { fehler: "akteur_fehlt" };
  if (!KORREKTUR_FELDER.includes(feld)) return { fehler: "feld_unbekannt" };
  if (!dossier.modell.gleise.some((g) => `${g.art}${g.nr}` === gleis)) return { fehler: "gleis_unbekannt" };
  if (wert != null && (typeof wert !== "number" || !Number.isFinite(wert) || wert < 0)) return { fehler: "wert_ungueltig" };
  const basis = geoeffnet(dossier, akteur, zeit);
  const jeGleis = { ...(basis.korrekturen[gleis] || {}) };
  if (wert == null) delete jeGleis[feld]; else jeGleis[feld] = { wert, von: wer(akteur), zeit };
  const korrekturen = { ...basis.korrekturen, [gleis]: jeGleis };
  if (!Object.keys(jeGleis).length) delete korrekturen[gleis];
  const neu = { ...basis, korrekturen, planer: wer(akteur), geaendert: zeit };
  neu.spur = fadenMit(neu, "korrigiert", akteur, zeit, { gleis, feld, wert });
  return { dossier: neu };
}

// (17.11.2026) L'Abschnitt 1 de l'Auf- und Abbau d'une FA est le texte d'un AUTRE Sicherungsplan : il ne
// change rien à la projection de celui-ci et ne rouvre donc pas un dossier remis ou contrôlé. De même (19.11.2026)
// l'Abschnitt 1 de l'Auf- und Abbau des signaux Lf (lfAbschnitt1.js).
const OHNE_WIEDEROEFFNEN = new Set(["bedarf", "kalkulation", "faAbschnitt1", "lfAbschnitt1"]);

/** Change un réglage du dossier (sens des km du plan, écart des Warngeber). */
export function optionSetzen(dossier, { feld, wert, akteur, zeit }) {
  if (!wer(akteur)) return { fehler: "akteur_fehlt" };
  if (!OPTION_FELDER.includes(feld)) return { fehler: "feld_unbekannt" };
  // Les saisies par feuille passent, champ par champ et tracées, par blattWertSetzen.
  if (feld === "blattWerte") return { fehler: "feld_unbekannt" };
  // Une valeur hors des bornes d'une règle officielle n'entre pas au dossier.
  if (PARAMETER[feld] && wert != null && regelwerk({ [feld]: wert }).verstoesse.length) return { fehler: "wert_ausserhalb_regel" };
  if (PARAMETER_WEITERE[feld] && wert != null && regelwerkWeitere({ [feld]: wert }).verstoesse.length) return { fehler: "wert_ausserhalb_regel" };
  const frei = DOSSIER_ANGABEN_FREI.includes(feld);
  if (frei && wert != null) {
    if (typeof wert !== "object") return { fehler: "wert_ungueltig" };
    let zeichen;
    try { zeichen = JSON.stringify(wert).length; } catch { return { fehler: "wert_ungueltig" }; }
    if (zeichen > ANGABE_FREI_MAX_ZEICHEN) return { fehler: "wert_zu_gross" };
  }
  // Le besoin en matériel et la calculation ne touchent pas la sécurité : ils s'écrivent
  // sans rouvrir un dossier remis ou contrôlé (les autres champs libres le rouvrent).
  const basis = OHNE_WIEDEROEFFNEN.has(feld) ? dossier : geoeffnet(dossier, akteur, zeit);
  const optionen = { ...basis.optionen, [feld]: frei && wert != null ? JSON.parse(JSON.stringify(wert)) : wert };
  if (frei && wert == null) delete optionen[feld];
  // Ces quatre champs ne sont pas de la planification : qui les remplit ne devient pas le Planer.
  const neu = { ...basis, optionen, planer: OHNE_WIEDEROEFFNEN.has(feld) ? basis.planer : wer(akteur), geaendert: zeit };
  // Un champ libre peut être lourd : le fil dit qu'il a changé, pas ce qu'il contient.
  neu.spur = fadenMit(neu, "option_gesetzt", akteur, zeit, frei ? { feld, gesetzt: wert != null } : { feld, wert });
  return { dossier: neu };
}

/** Acquitte une alerte : « je l'ai lue, voici ce que j'en fais ». */
export function quittieren(dossier, { schluessel, bemerkung, akteur, zeit }, optionen) {
  if (!wer(akteur)) return { fehler: "akteur_fehlt" };
  const h = hinweiseVon(dossier, optionen).find((x) => x.schluessel === schluessel);
  if (!h) return { fehler: "hinweis_unbekannt" };
  if (h.art === HINWEIS_ART.SPERREND) return { fehler: "sperrend_nicht_quittierbar" };
  const basis = geoeffnet(dossier, akteur, zeit);
  const neu = { ...basis, quittiert: { ...basis.quittiert, [schluessel]: { von: wer(akteur), zeit, bemerkung: String(bemerkung || "").trim() } }, geaendert: zeit };
  neu.spur = fadenMit(neu, "quittiert", akteur, zeit, { schluessel });
  return { dossier: neu };
}

/** Ce qui manque encore avant le contrôle. Liste vide = prêt. */
export function offenVorPruefung(dossier, optionen) {
  return hinweiseVon(dossier, optionen)
    .filter((h) => h.art === HINWEIS_ART.SPERREND || (h.art === HINWEIS_ART.ZU_QUITTIEREN && !h.quittiert))
    .map((h) => ({ schluessel: h.schluessel, code: h.code, art: h.art }));
}

/**
 * L'état de CE QUI SORT (ausgabeStatus.js) : « geprüft » / « exportiert » d'un dossier contrôlé ;
 * « vollständig » dès que plus aucun Hinweis n'est à corriger ni à quittieren ; sinon l'état du
 * dossier (Entwurf). L'état du dossier, lui, ne bouge pas : la Planprüfung reste à une 2e personne.
 */
export function ausgabeStatus(dossier, optionen) {
  if (!dossier) return ZUSTAND.ENTWURF;
  if (dossier.zustand === ZUSTAND.GEPRUEFT || dossier.zustand === ZUSTAND.EXPORTIERT) return dossier.zustand;
  try { return offenVorPruefung(dossier, optionen).length ? dossier.zustand || ZUSTAND.ENTWURF : STATUS_VOLLSTAENDIG; }
  catch { return dossier.zustand || ZUSTAND.ENTWURF; }
}

// ── VAGUE 3 · F3 (C19, 30.11.2026) : le compte nommé pour la Planprüfung (clé projektierung:pruefer_person_glocke_1130) ──
// `pruefPerson` = { konto: <uuid du compte> } : l'adresse de la cloche, jamais un nom. Le dossier ne le porte que
// pendant que le Planer l'a nommé à la remise ; une remise sans nom l'efface. Il ne juge rien : la règle des quatre
// yeux reste celle de `pruefungAbschliessen` et du serveur (planKonten).
const KONTO_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Le dossier avec le compte nommé (`konto` valide), ou sans (vide, hors forme). Sans changement : le MÊME objet. */
export function pruefPersonSetzen(dossier, konto) {
  if (!dossier) return dossier;
  const k = String(konto == null ? "" : konto).trim().toLowerCase();
  if (KONTO_ID.test(k)) return dossier.pruefPerson && dossier.pruefPerson.konto === k ? dossier : { ...dossier, pruefPerson: { konto: k } };
  if (!("pruefPerson" in dossier)) return dossier;
  const { pruefPerson: _weg, ...ohne } = dossier;   // eslint-disable-line no-unused-vars
  return ohne;
}

/**
 * Les comptes qu'on peut nommer : actifs, d'un profil qui écrit le Wochenplan (`darf`), jamais le sien, ni (G2, réserve 1)
 * un compte qui a planifié ce dossier dans le cycle en cours (`planKonten` de l'enveloppe, tenu par le serveur) : le
 * serveur le refuserait comme Prüfer (règle des quatre yeux, 20261130120000 ②).
 * @param {Array<{id,email,drole,aktiv}>} konten  `dispo_team_konten` (20261106140100)
 * @param {string[]} [planKonten]  les comptes qui planifient (ids), à écarter
 * @returns {Array<{konto:string, drole:string, email:string}>}
 */
export function pruefKandidaten(konten, darf, ichId, planKonten = []) {
  const ich = String(ichId || "").toLowerCase();
  const planer = new Set((Array.isArray(planKonten) ? planKonten : []).map((k) => String(k == null ? "" : k).trim().toLowerCase()).filter(Boolean));
  return (Array.isArray(konten) ? konten : [])
    .filter((k) => k && k.aktiv === true && KONTO_ID.test(String(k.id || "")) && String(k.id).toLowerCase() !== ich && !planer.has(String(k.id).toLowerCase()) && typeof darf === "function" && darf(k.drole) === true)
    .map((k) => ({ konto: String(k.id).toLowerCase(), drole: String(k.drole || ""), email: String(k.email || "") }))
    .sort((a, b) => a.drole.localeCompare(b.drole) || a.email.localeCompare(b.email));
}

export function zurPruefungGeben(dossier, { akteur, zeit }, optionen) {
  if (!wer(akteur)) return { fehler: "akteur_fehlt" };
  if (dossier.zustand !== ZUSTAND.ENTWURF) return { fehler: "falscher_zustand" };
  const offen = offenVorPruefung(dossier, optionen);
  if (offen.length) return { fehler: "noch_offen", offen };
  const neu = { ...dossier, zustand: ZUSTAND.ZUR_PRUEFUNG, planer: wer(akteur), geaendert: zeit };
  neu.spur = fadenMit(neu, "zur_pruefung", akteur, zeit);
  return { dossier: neu };
}

/**
 * Le contrôle par une deuxième personne. `ergebnis` : "geprueft" ou "zurueck"
 * (retour au Planer, avec un motif obligatoire).
 */
export function pruefungAbschliessen(dossier, { akteur, zeit, ergebnis, grund }, optionen) {
  const pruefer = wer(akteur);
  if (!pruefer) return { fehler: "akteur_fehlt" };
  if (dossier.zustand !== ZUSTAND.ZUR_PRUEFUNG) return { fehler: "falscher_zustand" };
  if (gleichePerson(dossier.planer, pruefer)) return { fehler: "planer_darf_nicht_pruefen" };
  // Les quatre yeux, en entier : celui qui a saisi, réglé ou acquitté depuis
  // le dernier contrôle a planifié, même si un autre a remis le dossier.
  if (hatGeplant(dossier, pruefer)) return { fehler: "planer_darf_nicht_pruefen" };
  if (ergebnis === "zurueck") {
    const motiv = String(grund || "").trim();
    if (!motiv) return { fehler: "grund_fehlt" };
    const neu = { ...dossier, zustand: ZUSTAND.ENTWURF, geaendert: zeit };
    neu.spur = fadenMit(neu, "zurueckgegeben", akteur, zeit, { grund: motiv });
    return { dossier: neu };
  }
  if (ergebnis !== "geprueft") return { fehler: "ergebnis_unbekannt" };
  // La liste de contrôle du Prüfer (pruefliste.js) : dès qu'elle est ouverte sur ce dossier,
  // tant qu'un point bloque, pas de « geprüft » (le refus nomme les points).
  const pl = !(dossier.optionen || {}).pruefliste ? { abschliessbar: true } : prueflisteAuswerten(modellMitKorrekturen(dossier.modell, dossier.korrekturen), planVon({ ...dossier, gepruefterPlan: null }, optionen),
    (dossier.optionen || {}).pruefliste, { haus: optionen && optionen.haus });
  if (!pl.abschliessbar) return { fehler: "pruefliste_offen", offen: pl.blockiert };
  const neu = { ...dossier, zustand: ZUSTAND.GEPRUEFT, pruefer: { ...pruefer, zeit }, gepruefterPlan: planVon({ ...dossier, gepruefterPlan: null }, optionen), geaendert: zeit };
  neu.spur = fadenMit(neu, "geprueft", akteur, zeit);
  return { dossier: neu };
}

/** La feuille est sortie : seulement d'un dossier contrôlé. */
export function alsExportiertMarkieren(dossier, { akteur, zeit }) {
  if (!wer(akteur)) return { fehler: "akteur_fehlt" };
  if (dossier.zustand !== ZUSTAND.GEPRUEFT && dossier.zustand !== ZUSTAND.EXPORTIERT) return { fehler: "nicht_geprueft" };
  const neu = { ...dossier, zustand: ZUSTAND.EXPORTIERT, geaendert: zeit };
  neu.spur = fadenMit(neu, "exportiert", akteur, zeit);
  return { dossier: neu };
}

// ════════════════════════════════════════════════════════════
//  LES SIGNATURES DE LA FEUILLE (17.11.2026)
// ════════════════════════════════════════════════════════════

/** Les quatre lignes du cadre des signatures, dans l'ordre de la feuille. */
export const UNTERSCHRIFT_ROLLEN = Object.freeze(["planer", "pruefer", "montage", "tfa"]);
export const UNTERSCHRIFT_GRENZEN = Object.freeze({ firma: 60, name: 60, bild: 120000 });
const BILD_ANFANG = "data:image/png;base64,";
const istDatum = (t) => /^\d{4}-\d{2}-\d{2}$/.test(t) && !Number.isNaN(Date.parse(`${t}T12:00:00Z`));

/**
 * Une ligne du cadre des signatures : Firma, Name, Datum, Unterschrift. Seuls les champs donnés changent ;
 * une chaîne vide (ou null) efface le champ. La signature est l'image tracée dans l'app (PNG), jamais
 * fabriquée. Permis dans tout état du dossier (on signe après le contrôle, et encore sur le chantier),
 * sauf sur une version archivée. Le fil garde qui a écrit quelle ligne — sans l'image.
 * @param {object} dossier
 * @param {{rolle:string, werte:{firma?:string|null, name?:string|null, datum?:string|null, bild?:string|null}, akteur:object, zeit:string}} p
 */
export function unterschriftSetzen(dossier, { rolle, werte, akteur, zeit }) {
  if (!wer(akteur)) return { fehler: "akteur_fehlt" };
  if (dossier.archiv) return { fehler: "archiv_nur_lesen" };
  if (!UNTERSCHRIFT_ROLLEN.includes(rolle)) return { fehler: "unterschrift_rolle_unbekannt" };
  if (!werte || typeof werte !== "object" || Array.isArray(werte)) return { fehler: "wert_ungueltig" };
  // La ligne du Planprüfer se signe par une deuxième personne, jamais depuis le compte de qui a planifié.
  if (rolle === "pruefer" && werte.bild && hatGeplant(dossier, akteur)) return { fehler: "planer_darf_nicht_pruefen" };
  const zeile = { ...(((dossier.unterschriften || {})[rolle]) || {}) };
  const geaendert = [];
  for (const feld of ["firma", "name", "datum", "bild"]) {
    if (!(feld in werte)) continue;
    const roh = werte[feld];
    const leer = roh == null || (typeof roh === "string" && roh.trim() === "");
    if (!leer && typeof roh !== "string") return { fehler: "wert_ungueltig" };
    const wert = leer ? null : feld === "bild" ? roh : roh.trim();
    if (wert != null) {
      if ((feld === "firma" || feld === "name") && wert.length > UNTERSCHRIFT_GRENZEN[feld]) return { fehler: "unterschrift_text_zu_lang" };
      if (feld === "datum" && !istDatum(wert)) return { fehler: "unterschrift_datum_ungueltig" };
      if (feld === "bild" && (!wert.startsWith(BILD_ANFANG) || wert.length <= BILD_ANFANG.length || wert.length > UNTERSCHRIFT_GRENZEN.bild)) return { fehler: "unterschrift_bild_ungueltig" };
    }
    if ((zeile[feld] ?? null) === wert) continue;
    if (wert == null) delete zeile[feld]; else zeile[feld] = wert;
    geaendert.push(feld);
  }
  if (!geaendert.length) return { dossier };
  // Qui a posé la signature, et quand : sur la ligne elle-même, pour l'écran.
  if (geaendert.includes("bild")) { if (zeile.bild) { zeile.bildVon = wer(akteur); zeile.bildZeit = zeit; } else { delete zeile.bildVon; delete zeile.bildZeit; } }
  const alle = { ...(dossier.unterschriften || {}) };
  if (Object.keys(zeile).length) alle[rolle] = zeile; else delete alle[rolle];
  const neu = { ...dossier, geaendert: zeit };
  if (Object.keys(alle).length) neu.unterschriften = alle; else delete neu.unterschriften;
  neu.spur = fadenMit(neu, "unterschrift_gesetzt", akteur, zeit, { rolle, felder: geaendert, unterschrieben: Boolean(zeile.bild) });
  return { dossier: neu };
}

const datumDeutsch = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "")); return m ? `${m[3]}.${m[2]}.${m[1]}` : ""; };
/** Une ligne de la feuille : ce que le déroulement du dossier donne, puis ce qui a été saisi par-dessus. */
function zeileMitUnterschrift(basis, eintrag) {
  if (!eintrag) return basis;
  const z = { ...(basis || {}) };
  if (eintrag.firma) z.firma = eintrag.firma;
  if (eintrag.name) z.name = eintrag.name;
  if (eintrag.datum) z.datum = datumDeutsch(eintrag.datum);
  if (eintrag.bild) z.bild = eintrag.bild;
  return Object.keys(z).length ? z : null;
}

/** Ce que la feuille imprime dans le cadre des signatures : Planer et Planprüfer d'après le déroulement
 *  du dossier, et par-dessus ce qui a été saisi et signé dans l'app (`unterschriftSetzen`). */
export function blattOptionen(dossier, { firma = "", datum = (zeit) => (zeit ? (berlinTag(c3oxUtc(zeit)) || "").split("-").reverse().join(".") : ""), haus, status } = {}) {   // M3 c3ox (29.11) : le JOUR DE BERLIN de l'acte, au format allemand « JJ.MM.AAAA » comme le PDF principal (dossierPdf.js:124) et DossierAblauf.jsx:256 — défaut M3 (#14) ; il ne sert plus qu'au PDF « weitere Seiten » (ProjektierungBereich.jsx:815) (hier : le jour UTC, en ISO)
  const zeile = (p, zeit) => (p ? { firma, name: p.name, datum: datum(zeit) } : null);
  const planZeit = [...(dossier.spur || [])].reverse().find((s) => s.aktion === "zur_pruefung");
  const stand = status || ausgabeStatus(dossier, { haus });
  // La case « Planer » : remplie dès que la planification est terminée (date de la remise à la
  // Planprüfung, ou sans remise celle de la dernière écriture) ; vide tant que c'est un Entwurf.
  const fertig = stand === STATUS_VOLLSTAENDIG && dossier.zustand === ZUSTAND.ENTWURF;
  const u = dossier.unterschriften || {};
  const montage = zeileMitUnterschrift(null, u.montage); const tfa = zeileMitUnterschrift(null, u.tfa);
  return {
    status: stand,
    planer: zeileMitUnterschrift(fertig ? zeile(dossier.planer, dossier.geaendert || dossier.angelegt) : dossier.zustand === ZUSTAND.ENTWURF ? null : zeile(dossier.planer, planZeit && planZeit.zeit), u.planer),
    // Date et signature du Planprüfer : seulement quand le contrôle est fait, sinon la feuille dirait un contrôle qui n'a pas eu lieu.
    pruefer: dossier.pruefer ? zeileMitUnterschrift(zeile(dossier.pruefer, dossier.pruefer.zeit), u.pruefer)
      : zeileMitUnterschrift(null, u.pruefer && { firma: u.pruefer.firma, name: u.pruefer.name }),
    ...(montage ? { montage } : {}), ...(tfa ? { tfa } : {}),
  };
}

// ════════════════════════════════════════════════════════════
//  LES SAISIES PAR FEUILLE (16.11.2026, « champs en noir » du propriétaire)
// ════════════════════════════════════════════════════════════

const Q_EINGABE = "Eingabe des Planers auf dem Blatt (Vorgabe des Hauses, 16.11.2026)";
/** Les champs d'une feuille que le planificateur saisit à la main ; la saisie passe devant le
 *  calcul (logic.js). Bornes tirées de regelwerk.js quand la règle en a. */
export const BLATT_FELDER = Object.freeze({
  warngeberLinks: { art: "anzahl", min: PARAMETER.warngeberJeRichtungMin.min, max: 500, einheit: "Stück", quelle: PARAMETER.warngeberZaehlung.quelle },
  warngeberRechts: { art: "anzahl", min: PARAMETER.warngeberJeRichtungMin.min, max: 500, einheit: "Stück", quelle: PARAMETER.warngeberZaehlung.quelle },
  abstandM: { art: "zahl", min: PARAMETER.abstandWarngeberM.min, max: PARAMETER.abstandWarngeberM.max, einheit: "m", quelle: PARAMETER.abstandWarngeberM.quelle },
  zuschlagS: { art: "zahl", min: PARAMETER.sicherheitszuschlagS.min, max: PARAMETER.sicherheitszuschlagS.max, einheit: "s", quelle: PARAMETER.sicherheitszuschlagS.quelle },
  raeumzeitS: { art: "zahl", min: PARAMETER.raeumzeitNglS.min, max: PARAMETER.raeumzeitNglS.max, einheit: "s", quelle: PARAMETER.raeumzeitNglS.quelle },
  zentraleOrt: { art: "text", max: 200, quelle: Q_EINGABE },
  // « Von und Nach » des deux bouts (gare, signal) : lus dans l'Abschnitt 1 quand il les nomme, sinon saisis.
  vonLinks: { art: "text", max: 80, quelle: Q_EINGABE },
  nachRechts: { art: "text", max: 80, quelle: Q_EINGABE },
  wandernd: { art: "ja_nein", quelle: Q_EINGABE },
  besonderheiten: { art: "text", max: 2000, quelle: Q_EINGABE },
});

function blattWertGueltig(def, wert) {
  if (def.art === "ja_nein") return typeof wert === "boolean";
  if (def.art === "text") return typeof wert === "string" && wert.trim().length > 0 && wert.length <= def.max;
  if (typeof wert !== "number" || !Number.isFinite(wert)) return false;
  if (def.art === "anzahl" && !Number.isInteger(wert)) return false;
  return wert >= def.min && wert <= def.max;
}

/**
 * Saisit (ou efface, `wert` undefined/null) un champ d'une feuille. `blatt` = la clé de la feuille
 * (logic.js, blattSchluessel : ses voies protégées jointes par « / »). Tracé (qui, quand), borné
 * (BLATT_FELDER), refusé sur une version archivée ; rouvre un dossier remis comme toute saisie.
 */
export function blattWertSetzen(dossier, { blatt, feld, wert, akteur, zeit }) {
  if (!wer(akteur)) return { fehler: "akteur_fehlt" };
  if (dossier.archiv) return { fehler: "archiv_nur_lesen" };
  const def = BLATT_FELDER[feld];
  if (!def) return { fehler: "feld_unbekannt" };
  // La clé se décompose en noms de voies connus (un nom réel contient lui-même « / »).
  if (!blattGleise(blatt, (dossier.modell.gleise || []).map((g) => g.name || `${g.art}${g.nr}`))) return { fehler: "blatt_unbekannt" };
  const loeschen = wert === undefined || wert === null;
  if (!loeschen && !blattWertGueltig(def, wert)) return { fehler: def.art === "text" || def.art === "ja_nein" ? "wert_ungueltig" : "wert_ausserhalb_regel" };
  const basis = geoeffnet(dossier, akteur, zeit);
  const alle = { ...((basis.optionen || {}).blattWerte || {}) };
  const jeBlatt = { ...(alle[blatt] || {}) };
  if (loeschen) delete jeBlatt[feld]; else jeBlatt[feld] = { wert: def.art === "text" ? wert.trim() : wert, von: wer(akteur), zeit };
  if (Object.keys(jeBlatt).length) alle[blatt] = jeBlatt; else delete alle[blatt];
  const optionen = { ...basis.optionen, blattWerte: alle };
  if (!Object.keys(alle).length) delete optionen.blattWerte;
  const neu = { ...basis, optionen, planer: wer(akteur), geaendert: zeit };
  neu.spur = fadenMit(neu, "blatt_wert_gesetzt", akteur, zeit, { blatt, feld, wert: loeschen ? null : jeBlatt[feld].wert });
  return { dossier: neu };
}

/**
 * Pour l'écran : par feuille du plan calculé, chaque champ « en noir » avec sa valeur et
 * d'où elle vient. Pur, ne lit que le plan (les saisies y sont posées par logic.js).
 * @returns {Array<{schluessel:string, blatt:number, blattArt:string, felder:Object<string,
 *   {wert:any, herkunft:"berechnet"|"gelesen"|"eingegeben", grenzen:{min?,max?,einheit?,art}, quelle:string, von?:{id,name}, zeit?:string, berechnet?:any}>}>}
 */
export function blattFelder(plan) {
  const werte = ((plan && plan.regelwerk) || {}).werte || {};
  const herkunftR = ((plan && plan.regelwerk) || {}).herkunft || {};
  return ((plan && plan.blaetter) || []).map((b, i) => {
    const eingaben = b.eingaben || {};
    const wg = b.warngeber || null;
    const richtung = wg ? wg.richtung || { links: wg.jeRichtung, rechts: wg.jeRichtung } : null;
    const gelesenRaeum = b.schutzgleisArt === "agl" && herkunftR.raeumzeitAglS === 2 // regelwerk.js : 2 = lu dans le plan;
    const rechnung = {
      warngeberLinks: [richtung ? richtung.links : null, "berechnet"],
      warngeberRechts: [richtung ? richtung.rechts : null, "berechnet"],
      abstandM: [wg ? wg.abstandM : werte.abstandWarngeberM ?? null, "berechnet"],
      zuschlagS: [b.zuschlagS ?? null, "berechnet"],
      raeumzeitS: [b.raeumzeitS ?? null, gelesenRaeum ? "gelesen" : "berechnet"],
      zentraleOrt: [b.zentrale ?? null, "berechnet"],
      vonLinks: [(b.vonNach && b.vonNach[0]) || null, "gelesen"],
      nachRechts: [(b.vonNach && b.vonNach[1]) || null, "gelesen"],
      wandernd: [Boolean(b.wanderndeBaustelle), "gelesen"],
      besonderheiten: [b.besonderheiten ?? null, "berechnet"],
    };
    const felder = {};
    for (const [feld, def] of Object.entries(BLATT_FELDER)) {
      const e = eingaben[feld];
      const grenzen = { art: def.art, ...(def.min != null ? { min: def.min } : {}), ...(def.max != null ? { max: def.max } : {}), ...(def.einheit ? { einheit: def.einheit } : {}) };
      felder[feld] = e
        ? { wert: e.wert, herkunft: "eingegeben", grenzen, quelle: Q_EINGABE, von: e.von || null, zeit: e.zeit || null, ...(feld.startsWith("warngeber") && wg && wg.berechnet != null ? { berechnet: wg.berechnet } : {}),
          // La valeur du système avant la saisie, quand elle est connue (par sens pour les Warngeber).
          ...(feld === "warngeberLinks" && wg && wg.berechnetRichtung ? { system: wg.berechnetRichtung.links } : feld === "warngeberRechts" && wg && wg.berechnetRichtung ? { system: wg.berechnetRichtung.rechts } : b.systemWerte && feld in b.systemWerte ? { system: b.systemWerte[feld] } : {}) }
        : { wert: rechnung[feld][0], herkunft: rechnung[feld][1], grenzen, quelle: def.quelle };
    }
    return { schluessel: (b.schutzgleise || []).join(" / "), blatt: i, blattArt: b.blattArt, felder };
  });
}

/**
 * Remplace le plan lu d'un dossier existant (saisie manuelle complétée, agent « manuell ») sans
 * recréer le dossier : même id, même fil ; un dossier remis ou contrôlé se rouvre. Le numéro
 * du Sicherungsplan doit rester le même.
 *
 * Le formulaire s'ouvre sur le plan CORRIGÉ (`modellMitKorrekturen`) : ses valeurs portent déjà les saisies
 * faites au Gleis, qui ne restent donc pas par-dessus (une correction ancienne l'emportait sur la valeur
 * qu'on venait d'écrire). Seule la Räumzeit d'une voie, que le formulaire ne montre pas, est gardée.
 * Ce qui vise une voie ou une feuille la SUIT quand une voie est ôtée ou change de rang.
 */
const gleisZuordnung = (alt, neu) => {
  const gleich = (a, b) => a && b && a.art === b.art && String(a.name || "").trim() === String(b.name || "").trim();
  const altListe = alt.gleise || [];
  const vergeben = new Set();
  const zu = {};
  const nehmen = (n, a) => { if (a && !vergeben.has(gleisKey(a))) { vergeben.add(gleisKey(a)); zu[gleisKey(a)] = gleisKey(n); return true; } return false; };
  const offen = (neu.gleise || []).filter((n) => !nehmen(n, altListe.find((a) => gleisKey(a) === gleisKey(n) && gleich(a, n))));
  const rest = offen.filter((n) => !nehmen(n, altListe.find((a) => gleich(a, n) && !vergeben.has(gleisKey(a)))));
  // Même rang, autre nom : la voie a été renommée au formulaire.
  for (const n of rest) nehmen(n, altListe.find((a) => gleisKey(a) === gleisKey(n)));
  return zu;
};
const jeGleisUmziehen = (wert, zu) => (wert && typeof wert === "object" && !Array.isArray(wert)
  ? Object.fromEntries(Object.entries(wert).filter(([k]) => zu[k]).map(([k, v]) => [zu[k], v])) : wert);
function jeBlattUmziehen(basis, neu, zu) {
  const a = planVon({ ...basis, zustand: ZUSTAND.ENTWURF, gepruefterPlan: null }).blaetter || [];
  const n = planVon(neu).blaetter || [];
  const name = (modell, s) => { const g = (modell.gleise || []).find((x) => (x.name || gleisKey(x)) === s); return g ? gleisKey(g) : null; };
  const wohin = a.map((b) => {
    const ziel = (b.schutzgleise || []).map((s) => zu[name(basis.modell, s)] || null).join("|");
    return n.findIndex((x) => (x.schutzgleise || []).map((s) => name(neu.modell, s)).join("|") === ziel);
  });
  if (wohin.every((j, i) => i === j)) return neu;
  const karte = (o) => (o && typeof o === "object" ? Object.fromEntries(Object.entries(o).filter(([i]) => (wohin[i] ?? -1) >= 0).map(([i, v]) => [wohin[i], v])) : o);
  const optionen = { ...neu.optionen };
  if (optionen.handschalter && typeof optionen.handschalter === "object") {
    const h = { ...optionen.handschalter };
    if (h.zentraleKm) h.zentraleKm = karte(h.zentraleKm);
    if (h.richtungen) h.richtungen = karte(h.richtungen);
    if (Array.isArray(h.fahrwege)) h.fahrwege = h.fahrwege.filter((f) => (wohin[f.blatt] ?? -1) >= 0).map((f) => ({ ...f, blatt: wohin[f.blatt] }));
    optionen.handschalter = h;
  }
  return { ...neu, optionen, ...(neu.zeichnungen ? { zeichnungen: karte(neu.zeichnungen) } : {}) };
}
export function modellErsetzen(dossier, { modell, akteur, zeit }) {
  if (!wer(akteur)) return { fehler: "akteur_fehlt" };
  if (dossier.archiv) return { fehler: "archiv_nur_lesen" };
  if (!modell || !modell.kopf || !modell.kopf.nummer || !Array.isArray(modell.gleise)) return { fehler: "kein_sicherungsplan" };
  if (modell.kopf.nummer !== dossier.nummer) return { fehler: DOSSIER_FEHLER.ANDERER_PLAN };
  const basis = geoeffnet(dossier, akteur, zeit);
  const zu = gleisZuordnung(dossier.modell || {}, modell);
  const korrekturen = {};
  for (const [g, felder] of Object.entries(basis.korrekturen || {})) if (zu[g] && felder && felder.raeumzeitS) korrekturen[zu[g]] = { raeumzeitS: felder.raeumzeitS };
  const optionen = { ...basis.optionen };
  for (const feld of Object.keys(optionen)) if (angabeBezug(feld) === BEZUG.GLEIS) optionen[feld] = jeGleisUmziehen(optionen[feld], zu);
  const neu = jeBlattUmziehen(basis, { ...basis, modell, korrekturen, optionen, planer: wer(akteur), geaendert: zeit }, zu);
  neu.spur = fadenMit(neu, "modell_ersetzt", akteur, zeit, { herkunft: modell.herkunft || null });
  return { dossier: neu };
}

// ════════════════════════════════════════════════════════════
//  LES GESTES DU CYCLE DE VIE (16.11.2026)
// ════════════════════════════════════════════════════════════

function kopie(wert) { return wert == null ? wert : JSON.parse(JSON.stringify(wert)); }
function einfrieren(wert) {
  if (wert && typeof wert === "object" && !Object.isFrozen(wert)) { Object.values(wert).forEach(einfrieren); Object.freeze(wert); }
  return wert;
}
/** La forme canonique d'une valeur : les mêmes données donnent le même texte,
 *  quel que soit l'ordre des clefs. « À l'identique » se juge là-dessus. */
function kanon(v) {
  if (Array.isArray(v)) return `[${v.map(kanon).join(",")}]`;
  if (v && typeof v === "object") return `{${Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${kanon(v[k])}`).join(",")}}`;
  return JSON.stringify(v === undefined ? null : v);
}
export const gleicherWert = (a, b) => kanon(a) === kanon(b);

function istKontrolliert(dossier) {
  return Boolean(dossier.gepruefterPlan) && (dossier.zustand === ZUSTAND.GEPRUEFT || dossier.zustand === ZUSTAND.EXPORTIERT);
}

/** Les refus des gestes neufs (ceux d'avant gardent leur code). */
export const DOSSIER_FEHLER = Object.freeze({
  NICHT_QUITTIERT: "nicht_quittiert", VERSION_UNBEKANNT: "version_unbekannt", VORGAENGER_FEHLT: "vorgaenger_fehlt",
  ANDERER_PLAN: "anderer_sicherungsplan", GLEICHER_PLAN: "gleicher_sicherungsplan", GLEICHE_ID: "gleiche_id",
});

// ── (a) Une Quittung se retire ───────────────────────────────────────────

/** Rouvre une alerte acquittée par erreur. En entwurf seulement : ailleurs,
 *  l'acquittement fait partie de ce qui est remis ou contrôlé. Le fil garde
 *  qui retire, quand, et l'acquittement retiré (auteur, heure, remarque). */
export function quittungZuruecknehmen(dossier, { schluessel, grund, akteur, zeit }) {
  if (!wer(akteur)) return { fehler: "akteur_fehlt" };
  if (dossier.zustand !== ZUSTAND.ENTWURF) return { fehler: "falscher_zustand" };
  const alt = (dossier.quittiert || {})[schluessel];
  if (!alt) return { fehler: DOSSIER_FEHLER.NICHT_QUITTIERT };
  const quittiert = { ...dossier.quittiert };
  delete quittiert[schluessel];
  const motiv = String(grund || "").trim();
  const neu = { ...dossier, quittiert, geaendert: zeit };
  neu.spur = fadenMit(neu, "quittung_zurueckgenommen", akteur, zeit, {
    schluessel, quittung: { von: alt.von || null, zeit: alt.zeit || null, bemerkung: alt.bemerkung || "" }, ...(motiv ? { grund: motiv } : {}),
  });
  return { dossier: neu };
}

// ── (c) Les quatre yeux ──────────────────────────────────────────────────

/** Ce que chaque geste du fil fait de l'état du dossier. */
const STAND_NACH = Object.freeze({
  zur_pruefung: ZUSTAND.ZUR_PRUEFUNG, zurueckgegeben: ZUSTAND.ENTWURF, zurueckgeholt: ZUSTAND.ENTWURF, wieder_geoeffnet: ZUSTAND.ENTWURF,
  neue_version: ZUSTAND.ENTWURF, geprueft: ZUSTAND.GEPRUEFT, exportiert: ZUSTAND.EXPORTIERT,
});

/**
 * Ceux qui ont planifié ce qui attend le contrôle : le Planer du dossier, et
 * quiconque l'a créé, rouvert, ou y a écrit en Entwurf depuis le dernier contrôle
 * (« Die Person, die die Planung durchführt, darf nicht die Planprüfung
 * durchführen », Vordruck 132.0118V10). La même règle que le serveur
 * (20261130122000, ① « qui planifie ») : l'écran ne propose jamais un contrôle
 * que le serveur refuserait. Ce qui a été contrôlé une fois l'a été par une
 * deuxième personne : ses auteurs ne comptent plus ensuite.
 * @returns {Array<{id:string,name:string}>}
 */
export function planende(dossier) {
  const spur = dossier.spur || [];
  let ab = 0;
  spur.forEach((s, i) => { if (s && s.aktion === "geprueft") ab = i + 1; });
  const personen = new Map();
  const merken = (p) => { const x = wer(p); if (x && !personen.has(personSchluessel(x))) personen.set(personSchluessel(x), x); };
  merken(dossier.planer);
  // Repris d'un dossier qui n'était pas contrôlé, ou d'un fichier importé : ses auteurs ont planifié ce dossier-ci.
  if (!ab && dossier.uebernahme) (dossier.uebernahme.planende || []).forEach(merken);
  if (!ab && dossier.herkunft) (dossier.herkunft.planende || []).forEach(merken);
  let stand = ab ? ZUSTAND.GEPRUEFT : ZUSTAND.ENTWURF;
  for (const s of spur.slice(ab)) {
    if (!s) continue;
    stand = STAND_NACH[s.aktion] || stand;
    // Rendre le dossier au Planer n'est pas planifier ; le remettre au contrôle, si.
    if (s.aktion === "zur_pruefung" || (stand === ZUSTAND.ENTWURF && s.aktion !== "zurueckgegeben")) merken(s.von);
  }
  return [...personen.values()];
}
/** Cette personne a-t-elle planifié ce dossier (depuis le dernier contrôle) ? */
export const hatGeplant = (dossier, person) => planende(dossier).some((p) => gleichePerson(p, person));

// ── (b) Retour en entwurf, et version suivante ───────────────────────────

/**
 * Un dossier « zur Prüfung » revient en entwurf, avec un motif. Le Prüfer
 * refuse (« zurueckgegeben », comme `pruefungAbschliessen` avec "zurueck"), ou
 * l'un de ceux qui ont planifié le reprend (« zurueckgeholt »). Rien n'a été
 * contrôlé : la version ne change pas.
 */
export function zurueckInEntwurf(dossier, { akteur, zeit, grund }) {
  const person = wer(akteur);
  if (!person) return { fehler: "akteur_fehlt" };
  if (dossier.zustand !== ZUSTAND.ZUR_PRUEFUNG) return { fehler: "falscher_zustand" };
  const motiv = String(grund || "").trim();
  if (!motiv) return { fehler: "grund_fehlt" };
  const selbst = hatGeplant(dossier, person);
  const neu = { ...dossier, zustand: ZUSTAND.ENTWURF, geaendert: zeit };
  neu.spur = fadenMit(neu, selbst ? "zurueckgeholt" : "zurueckgegeben", akteur, zeit, { grund: motiv });
  return { dossier: neu };
}

/** Une signature vaut pour la feuille signée : la version suivante repart sans date ni signature, et sans les noms du
 *  Planer et du Planprüfer (le déroulement les redonne). La firme, et le nom du Montage et du TFA, restent proposés.
 *  Ce qui a été signé est gardé dans la version archivée. */
function unterschriftenNeu(neu) {
  const alt = neu.unterschriften;
  if (!alt) return;
  const rest = {};
  for (const [rolle, z] of Object.entries(alt)) {
    const zeile = { ...(z && z.firma ? { firma: z.firma } : {}), ...(z && z.name && rolle !== "planer" && rolle !== "pruefer" ? { name: z.name } : {}) };
    if (Object.keys(zeile).length) rest[rolle] = zeile;
  }
  if (Object.keys(rest).length) neu.unterschriften = rest; else delete neu.unterschriften;
}

/** La version contrôlée, telle qu'elle se garde : tout ce qu'il faut pour la
 *  relire (calcul figé, réglages, saisies, acquittements, dessin, les deux noms). */
function archivMit(dossier, akteur, zeit, grund) {
  const eintrag = kopie({
    version: dossier.version, zustand: dossier.zustand, planer: dossier.planer, pruefer: dossier.pruefer,
    gepruefterPlan: dossier.gepruefterPlan, korrekturen: dossier.korrekturen || {}, optionen: dossier.optionen || {},
    quittiert: dossier.quittiert || {}, zeichnungen: dossier.zeichnungen || {}, geaendert: dossier.geaendert,
    ...(dossier.unterschriften ? { unterschriften: dossier.unterschriften } : {}),
    abgeloest: { von: wer(akteur), zeit, grund: grund || null },
  });
  return [...(dossier.versionen || []).filter((v) => v && v.version !== dossier.version), eintrag];
}

/**
 * Rouvre un dossier contrôlé (ou déjà sorti) en version suivante, avec un
 * motif. La version contrôlée reste dans `versionen` : figée, lisible par
 * `versionLesen`. Saisies, réglages et acquittements passent à la version
 * neuve ; le contrôle, lui, est à refaire.
 */
export function neueVersion(dossier, { akteur, zeit, grund }) {
  if (!wer(akteur)) return { fehler: "akteur_fehlt" };
  if (!istKontrolliert(dossier)) return { fehler: "falscher_zustand" };
  const motiv = String(grund || "").trim();
  if (!motiv) return { fehler: "grund_fehlt" };
  const neu = {
    ...dossier, zustand: ZUSTAND.ENTWURF, version: dossier.version + 1, pruefer: null, gepruefterPlan: null,
    versionen: archivMit(dossier, akteur, zeit, motiv), geaendert: zeit,
  };
  unterschriftenNeu(neu);
  neu.spur = fadenMit(neu, "neue_version", akteur, zeit, { aus: dossier.zustand, grund: motiv });
  return { dossier: neu };
}

/** Les versions contrôlées gardées, la plus récente d'abord (sans le calcul). */
export function versionenVon(dossier) {
  return [...(dossier.versionen || [])].filter(Boolean).sort((a, b) => b.version - a.version)
    .map((v) => ({ version: v.version, zustand: v.zustand, planer: v.planer || null, pruefer: v.pruefer || null, abgeloest: v.abgeloest || null }));
}

/**
 * Une version du dossier, à lire seulement : la version en cours, ou une
 * version contrôlée gardée — alors gelée, dans l'état où elle a été contrôlée
 * (`planVon` en rend le calcul figé), avec le fil jusqu'à elle.
 */
export function versionLesen(dossier, version) {
  if (version === dossier.version) return { dossier };
  const v = (dossier.versionen || []).find((x) => x && x.version === version);
  if (!v) return { fehler: DOSSIER_FEHLER.VERSION_UNBEKANNT };
  return {
    dossier: einfrieren(kopie({
      id: dossier.id, nummer: dossier.nummer, modell: dossier.modell, datei: dossier.datei || null, angelegt: dossier.angelegt,
      ...v, spur: (dossier.spur || []).filter((s) => s && s.version <= version), archiv: true,
    })),
  };
}

// ── La page du Lageplan gardée (lageplanAblage.js) ───────────────────────

/**
 * Pose ou retire le RENVOI vers la page du Lageplan gardée au magasin de fichiers.
 * En entwurf seulement. `zeiger: null` le retire. Jamais d'octets dans le dossier.
 */
export function lageplanDateiSetzen(dossier, { zeiger, akteur, zeit }) {
  const person = wer(akteur);
  if (!person) return { fehler: "akteur_fehlt" };
  if (dossier.zustand !== ZUSTAND.ENTWURF) return { fehler: "falscher_zustand" };
  if (zeiger != null) {
    const gut = typeof zeiger === "object" && typeof zeiger.dateiId === "string" && zeiger.dateiId && Array.isArray(zeiger.seiten) && zeiger.seiten.length > 0
      && zeiger.seiten.every((n) => Number.isInteger(n) && n >= 1) && !("data" in zeiger) && !("bytes" in zeiger);
    if (!gut) return { fehler: "wert_ungueltig" };
  } else if (!dossier.lageplanDatei) return { dossier };
  const neu = { ...dossier, geaendert: zeit };
  if (zeiger) {
    neu.lageplanDatei = { dateiId: zeiger.dateiId, sha256: zeiger.sha256 || null, seiten: [...zeiger.seiten], seitenzahl: zeiger.seitenzahl || null, groesse: zeiger.groesse || null, name: zeiger.name || null, zeit: zeiger.zeit || zeit };
  } else delete neu.lageplanDatei;
  neu.spur = fadenMit(neu, zeiger ? "lageplan_gespeichert" : "lageplan_entfernt", akteur, zeit, zeiger ? { seiten: [...zeiger.seiten] } : {});
  return { dossier: neu };
}

// ── Le dessin laisse sa ligne ────────────────────────────────────────────

/** Range le dessin du Lageplan. En entwurf seulement ; une suite de retouches
 *  du même auteur ne fait qu'une ligne au fil (son heure avance). */
export function zeichnungenSetzen(dossier, { zeichnungen, akteur, zeit }) {
  const person = wer(akteur);
  if (!person) return { fehler: "akteur_fehlt" };
  if (dossier.zustand !== ZUSTAND.ENTWURF) return { fehler: "falscher_zustand" };
  if (!zeichnungen || typeof zeichnungen !== "object" || Array.isArray(zeichnungen)) return { fehler: "wert_ungueltig" };
  const neu = { ...dossier, zeichnungen: kopie(zeichnungen), geaendert: zeit };
  const spur = dossier.spur || [];
  const letzter = spur[spur.length - 1];
  const gleicheHand = letzter && letzter.aktion === "zeichnung_geaendert" && letzter.version === dossier.version && letzter.von && letzter.von.id === person.id;
  neu.spur = gleicheHand ? [...spur.slice(0, -1), { ...letzter, zeit }] : fadenMit(neu, "zeichnung_geaendert", akteur, zeit);
  return { dossier: neu };
}

// ── (d) (e) Reprendre d'un autre dossier ─────────────────────────────────

/** Ce qu'un réglage du dossier vise dans le plan lu : c'est ce qui doit être
 *  resté identique pour qu'il passe à un autre plan lu. */
export const BEZUG = Object.freeze({
  FREI: "frei",               // ne vise rien du plan : passe toujours
  GLEIS: "gleis",             // un objet par voie (« ngl1 ») : passe voie par voie
  LAGE: "lage",               // des km ou une orientation : la position des voies et du chantier
  ABSCHNITT1: "abschnitt1",   // ce que l'Abschnitt 1 décrit (personnes, machines, Räumzeit, lieu)
  TEXT_2_12: "text_2_12",     // le texte de 2.12 (extinction de chaînes)
  MODELL: "modell",           // tout le plan lu (le choix prudent, par défaut)
});
export const ANGABE_BEZUG = Object.freeze({
  planKmAbsteigend: BEZUG.LAGE, einschaltungWahl: BEZUG.FREI,
  systemProfil: BEZUG.FREI, systemDetektor: BEZUG.FREI, zentraleKm: BEZUG.LAGE, ausschaltstellen: BEZUG.LAGE,
  katastermaschine: BEZUG.ABSCHNITT1, kennzeichnung36: BEZUG.TEXT_2_12,
  gleisWerte: BEZUG.GLEIS, sperrung: BEZUG.GLEIS, versicherte: BEZUG.ABSCHNITT1, posten: BEZUG.LAGE,
  faOeffnungen: BEZUG.LAGE, tunnel: BEZUG.LAGE, oberleitung: BEZUG.LAGE, ort: BEZUG.ABSCHNITT1,
  // Les saisies par feuille visent les feuilles telles que les voies et les km les font.
  blattWerte: BEZUG.LAGE,
});
/** Un paramètre de règle ne vise rien du plan, sauf celui que le plan donne lui-même (`erkennung`). */
export function angabeBezug(feld) {
  const p = (Object.hasOwn(PARAMETER, feld) && PARAMETER[feld]) || (Object.hasOwn(PARAMETER_WEITERE, feld) && PARAMETER_WEITERE[feld]) || null;
  if (p) return p.erkennung ? BEZUG.ABSCHNITT1 : BEZUG.FREI;
  return ANGABE_BEZUG[feld] || BEZUG.MODELL;
}

const gleisKey = (g) => `${g.art}${g.nr}`;
const lageVon = (modell) => ({
  gleise: (modell.gleise || []).map((g) => [gleisKey(g), g.name ?? null, g.kmVon ?? null, g.kmBis ?? null, g.kmText ?? null]),
  abschnitte: (modell.abschnitte1 || []).map((a) => [a.ort ?? null, a.kmVon ?? null, a.kmBis ?? null, a.art ?? null, a.laengeM ?? null, a.punkte || []]),
});
const planInhalt = (modell) => ({ ...modell, kopf: null, anlagen: null, hinweise: null });
/** Une voie d'un plan lu, comparée à la même clef dans l'autre : "gleich", "geaendert" ou "fehlt". */
function gleisStand(alt, neu, key) {
  const a = (alt.gleise || []).find((g) => gleisKey(g) === key);
  const n = (neu.gleise || []).find((g) => gleisKey(g) === key);
  if (!n) return "fehlt";
  return a && gleicherWert(a, n) ? "gleich" : "geaendert";
}
const BEZUG_CODE = Object.freeze({
  [BEZUG.LAGE]: "uebernahme_angabe_lage_geaendert", [BEZUG.ABSCHNITT1]: "uebernahme_angabe_abschnitt1_geaendert",
  [BEZUG.TEXT_2_12]: "uebernahme_angabe_text_geaendert", [BEZUG.MODELL]: "uebernahme_angabe_plan_geaendert",
});

/** Les réglages d'un dossier, posés sur un autre plan lu : ceux qui visent
 *  encore la même chose passent, les autres sont nommés avec leur raison. */
function angabenUebernehmen(alt, modell) {
  const optionen = {};
  const uebernommen = [];
  const offen = [];
  const am = alt.modell;
  const gleich = {
    [BEZUG.LAGE]: gleicherWert(lageVon(am), lageVon(modell)),
    [BEZUG.ABSCHNITT1]: gleicherWert(am.abschnitte1 || [], modell.abschnitte1 || []),
    [BEZUG.TEXT_2_12]: gleicherWert((am.texte || {})["2.12"] ?? null, (modell.texte || {})["2.12"] ?? null),
    [BEZUG.MODELL]: gleicherWert(planInhalt(am), planInhalt(modell)),
  };
  for (const [feld, wert] of Object.entries(alt.optionen || {})) {
    if (wert == null || !OPTION_FELDER.includes(feld)) continue;
    const bezug = angabeBezug(feld);
    if (bezug === BEZUG.FREI) {
      const ausserhalb = (PARAMETER[feld] && regelwerk({ [feld]: wert }).verstoesse.length) || (PARAMETER_WEITERE[feld] && regelwerkWeitere({ [feld]: wert }).verstoesse.length);
      if (ausserhalb) offen.push({ art: "angabe", feld, code: "uebernahme_angabe_ausserhalb_regel" });
      else { optionen[feld] = kopie(wert); uebernommen.push({ art: "angabe", feld }); }
    } else if (bezug === BEZUG.GLEIS) {
      const jeGleis = {};
      for (const [gleis, w] of Object.entries(wert && typeof wert === "object" ? wert : {})) {
        if (w == null) continue;
        const stand = gleisStand(am, modell, gleis);
        if (stand === "gleich") { jeGleis[gleis] = kopie(w); uebernommen.push({ art: "angabe", feld, gleis }); }
        else offen.push({ art: "angabe", feld, gleis, code: stand === "fehlt" ? "uebernahme_angabe_gleis_fehlt" : "uebernahme_angabe_gleis_geaendert" });
      }
      if (Object.keys(jeGleis).length) optionen[feld] = jeGleis;
    } else if (gleich[bezug]) {
      optionen[feld] = kopie(wert);
      uebernommen.push({ art: "angabe", feld });
    } else offen.push({ art: "angabe", feld, code: BEZUG_CODE[bezug] });
  }
  return { optionen, uebernommen, offen };
}

/** Les saisies : elles visent un champ d'une voie. Elles passent quand la voie
 *  est décrite à l'identique (et, pour la Räumzeit, l'Abschnitt 1 aussi) ;
 *  elles gardent leur auteur et leur heure. */
function korrekturenUebernehmen(alt, modell) {
  const korrekturen = {};
  const uebernommen = [];
  const offen = [];
  const erkanntGleich = gleicherWert(erkannteWerte(alt.modell), erkannteWerte(modell));
  for (const [gleis, felder] of Object.entries(alt.korrekturen || {})) {
    const stand = gleisStand(alt.modell, modell, gleis);
    for (const [feld, k] of Object.entries(felder || {})) {
      if (!k || k.wert == null || !KORREKTUR_FELDER.includes(feld)) continue;
      if (stand === "gleich" && (feld !== "raeumzeitS" || erkanntGleich)) {
        korrekturen[gleis] = { ...(korrekturen[gleis] || {}), [feld]: kopie(k) };
        uebernommen.push({ art: "korrektur", gleis, feld });
      } else offen.push({ art: "korrektur", gleis, feld, wert: k.wert, code: stand === "fehlt" ? "uebernahme_korrektur_gleis_fehlt" : "uebernahme_korrektur_gleis_geaendert" });
    }
  }
  return { korrekturen, uebernommen, offen };
}

/** Le plan avait été complété ou corrigé au formulaire : la nouvelle lecture remplace ces valeurs. Chaque rubrique
 *  qui change est nommée, pour que la correction d'hier ne disparaisse pas sans un mot. */
function formularNichtUebernommen(am, modell) {
  if (!am || (am.herkunft !== "manuell" && am.herkunft !== "ergaenzt")) return [];
  const aus = [];
  const da = (feld, a, b) => { if (!gleicherWert(a ?? null, b ?? null)) aus.push({ art: "formular", feld, code: "uebernahme_formular_geaendert" }); };
  da("kopf", am.kopf, modell.kopf);
  da("abschnitte1", am.abschnitte1, modell.abschnitte1);
  da("texte", am.texte, modell.texte);
  for (const g of am.gleise || []) {
    const stand = gleisStand(am, modell, gleisKey(g));
    if (stand !== "gleich") aus.push({ art: "formular", gleis: gleisKey(g), code: stand === "fehlt" ? "uebernahme_formular_gleis_fehlt" : "uebernahme_formular_gleis_geaendert" });
  }
  return aus;
}

/** Ce qu'un dessin vise : la géométrie de sa feuille. Les dates du plan n'en
 *  font pas partie — une prolongation garde le dessin. */
const blattGeometrie = (b) => (b ? {
  schutzgleise: b.schutzgleise, blattArt: b.blattArt, einschaltArt: b.einschaltArt, kmKlein: b.kmKlein, kmGross: b.kmGross,
  ausdehnungM: b.ausdehnungM, links: b.links, rechts: b.rechts,
} : null);

/** Les dessins : un par feuille (clef = rang de la feuille), posé sur une page
 *  du PDF. Il passe quand la feuille a la même géométrie et la page la même forme. */
function zeichnungenUebernehmen(alt, altPlan, modell, neuPlan) {
  const zeichnungen = {};
  const uebernommen = [];
  const offen = [];
  const anlage = (m, seite) => (m.anlagen || []).find((a) => a.seite === seite) || null;
  for (const [key, z] of Object.entries(alt.zeichnungen || {})) {
    if (!z || typeof z !== "object") continue;
    const leer = !(Array.isArray(z.referenzen) && z.referenzen.length) && !(z.versatz && Object.keys(z.versatz).length)
      && !(Array.isArray(z.objekte) && z.objekte.length);
    if (leer) continue;
    const i = Number(key);
    const blattGleich = Boolean(altPlan.blaetter[i]) && gleicherWert(blattGeometrie(altPlan.blaetter[i]), blattGeometrie(neuPlan.blaetter[i]));
    const seiteGleich = z.seite == null || gleicherWert(anlage(alt.modell, z.seite), anlage(modell, z.seite));
    if (blattGleich && seiteGleich) { zeichnungen[key] = kopie(z); uebernommen.push({ art: "zeichnung", blatt: i }); }
    else offen.push({ art: "zeichnung", blatt: i, code: blattGleich ? "uebernahme_zeichnung_seite_geaendert" : "uebernahme_zeichnung_blatt_geaendert" });
  }
  return { zeichnungen, uebernommen, offen };
}

const hinweisKern = (h) => { const kern = { ...h }; delete kern.schluessel; delete kern.art; delete kern.quittiert; return kern; };

/** Les acquittements : chacun vise une alerte. Il passe quand la même alerte
 *  sort encore, avec les mêmes valeurs, reste à acquitter, ET que ce dont elle
 *  parle n'a pas bougé : sa voie quand elle en nomme une (une alerte ne porte
 *  pas toujours la valeur qui l'a fait naître), sinon le contenu du plan lu. */
function quittungenUebernehmen(alt, altHinweise, neuHinweise, modell) {
  const planGleich = gleicherWert(planInhalt(alt.modell), planInhalt(modell));
  const istGleis = (k) => (alt.modell.gleise || []).some((g) => gleisKey(g) === k);
  const zielGleich = (h) => (h.gleis && istGleis(h.gleis) ? gleisStand(alt.modell, modell, h.gleis) === "gleich" : planGleich);
  const quittiert = {};
  const uebernommen = [];
  const offen = [];
  const unter = (liste, schluessel) => liste.filter((h) => h.schluessel === schluessel).map(hinweisKern);
  for (const [schluessel, q] of Object.entries(alt.quittiert || {})) {
    if (!q) continue;
    const vorher = unter(altHinweise, schluessel);
    const jetzt = unter(neuHinweise, schluessel);
    const code = String(schluessel).split("|")[0];
    const nochDa = jetzt.length > 0 && neuHinweise.some((h) => h.schluessel === schluessel && h.art === HINWEIS_ART.ZU_QUITTIEREN);
    // « Non repris la fois d'avant » n'est jamais acquitté d'avance pour cette fois-ci.
    const eigene = code.startsWith("uebernahme_");
    if (!eigene && nochDa && vorher.length > 0 && gleicherWert(vorher, jetzt) && vorher.every(zielGleich)) { quittiert[schluessel] = kopie(q); uebernommen.push({ art: "quittung", schluessel, hinweisCode: code }); }
    else offen.push({ art: "quittung", schluessel, hinweisCode: code, code: nochDa ? "uebernahme_quittung_hinweis_geaendert" : "uebernahme_quittung_hinweis_entfallen" });
  }
  return { quittiert, uebernommen, offen };
}

/** Ce qui n'a pas pu être repris d'une lecture précédente et que le
 *  planificateur doit avoir vu avant le contrôle : une alerte à acquitter par
 *  élément. Un acquittement non repris n'en fait pas : son alerte, si elle
 *  existe encore, est de nouveau ouverte d'elle-même. */
export function uebernahmeHinweise(dossier) {
  const u = dossier && dossier.uebernahme;
  if (!u || u.art !== "neue_lesung") return [];
  return (u.offen || []).filter((o) => o && o.art !== "quittung").map((o) => ({
    code: o.code, ...(o.gleis ? { gleis: o.gleis } : {}), ...(o.feld ? { feld: o.feld } : {}),
    ...(o.blatt != null ? { name: `Blatt ${o.blatt + 1}` } : {}), ...(o.wert != null ? { wert: o.wert } : {}), uebernahme: o.art,
  }));
}

const kurz = (d) => ({ id: d.id, nummer: d.nummer, version: d.version, zustand: d.zustand, datei: d.datei || null });

/**
 * Le même Sicherungsplan, relu (nouvelle version du PDF, même numéro) : un
 * dossier NEUF, en entwurf. De l'ancien passent les réglages, les saisies, les
 * dessins et les acquittements dont la cible existe encore à l'identique ; le
 * reste est rendu dans `nichtUebernommen`, gardé dans `dossier.uebernahme`, et
 * (sauf les acquittements) ressort en alerte à acquitter. L'ancien dossier
 * n'est pas touché.
 * @param {object} alt  le dossier de la lecture précédente
 * @param {object} p    { id, modell, datei, akteur, zeit } — comme `dossierAnlegen`
 * @param {object} [optionen]  { haus } — pour comparer les alertes des deux lectures
 * @returns {{dossier:object, uebernommen:Array, nichtUebernommen:Array}|{fehler:string}}
 */
export function neueLesungUebernehmen(alt, { id, modell, datei, akteur, zeit }, optionen) {
  const r = dossierAnlegen({ id, modell, datei, akteur, zeit });
  if (r.fehler) return r;
  if (!alt || !alt.modell || !alt.id) return { fehler: DOSSIER_FEHLER.VORGAENGER_FEHLT };
  if (alt.nummer !== r.dossier.nummer) return { fehler: DOSSIER_FEHLER.ANDERER_PLAN };
  if (alt.id === id) return { fehler: DOSSIER_FEHLER.GLEICHE_ID };
  const a = angabenUebernehmen(alt, modell);
  const k = korrekturenUebernehmen(alt, modell);
  const kontrolliert = istKontrolliert(alt);
  const kopf = { art: "neue_lesung", aus: kurz(alt), von: wer(akteur), zeit, planende: kontrolliert ? [] : planende(alt) };
  let neu = { ...r.dossier, optionen: a.optionen, korrekturen: k.korrekturen, vorgaenger: kurz(alt), lesung: (alt.lesung || 1) + 1 };
  const altPlan = planVon(alt, optionen);
  const z = zeichnungenUebernehmen(alt, altPlan, modell, planVon(neu, optionen));
  if (Object.keys(z.zeichnungen).length) neu.zeichnungen = z.zeichnungen;
  const f = formularNichtUebernommen(alt.modell, modell);
  neu.uebernahme = { ...kopf, uebernommen: [], offen: [...f, ...a.offen, ...k.offen, ...z.offen] };
  const q = quittungenUebernehmen(alt, hinweiseVon(alt, optionen), hinweiseVon(neu, optionen), modell);
  const uebernommen = [...a.uebernommen, ...k.uebernommen, ...z.uebernommen, ...q.uebernommen];
  const nichtUebernommen = [...f, ...a.offen, ...k.offen, ...z.offen, ...q.offen];
  neu = { ...neu, quittiert: q.quittiert, uebernahme: { ...kopf, uebernommen, offen: nichtUebernommen } };
  neu.spur = fadenMit(neu, "uebernommen", akteur, zeit, { vorgaenger: alt.id, uebernommen: uebernommen.length, offen: nichtUebernommen.length });
  return { dossier: neu, uebernommen, nichtUebernommen };
}

/**
 * Un dossier sert de modèle au plan voisin (autre numéro) : un dossier neuf
 * pour le plan lu, où passent les réglages de l'autre — ceux qui ne visent rien
 * du plan, et ceux dont la cible est identique dans les deux plans. Ni saisie,
 * ni acquittement, ni dessin : ils appartiennent au plan d'origine. Ce qui ne
 * passe pas est rendu et gardé pour être montré ; rien n'en est une alerte.
 * @returns {{dossier:object, uebernommen:Array, nichtUebernommen:Array}|{fehler:string}}
 */
export function alsVorlageUebernehmen(vorlage, { id, modell, datei, akteur, zeit }) {
  const r = dossierAnlegen({ id, modell, datei, akteur, zeit });
  if (r.fehler) return r;
  if (!vorlage || !vorlage.modell || !vorlage.id) return { fehler: DOSSIER_FEHLER.VORGAENGER_FEHLT };
  if (vorlage.nummer === r.dossier.nummer) return { fehler: DOSSIER_FEHLER.GLEICHER_PLAN };
  if (vorlage.id === id) return { fehler: DOSSIER_FEHLER.GLEICHE_ID };
  const a = angabenUebernehmen(vorlage, modell);
  const neu = {
    ...r.dossier, optionen: a.optionen,
    uebernahme: { art: "vorlage", aus: kurz(vorlage), von: wer(akteur), zeit, planende: [], uebernommen: a.uebernommen, offen: a.offen },
  };
  neu.spur = fadenMit(neu, "aus_vorlage", akteur, zeit, { vorgaenger: vorlage.id, vorlageNummer: vorlage.nummer, uebernommen: a.uebernommen.length, offen: a.offen.length });
  return { dossier: neu, uebernommen: a.uebernommen, nichtUebernommen: a.offen };
}

// ── Ce que la liste des dossiers montre ──────────────────────────────────

/**
 * Ce que le plan lu dit de lui-même, pour une ligne de liste : de quoi
 * chercher (Betriebsstelle, Strecke) et juger la validité sans charger le
 * dossier. `repository.js` peut l'étaler dans sa ligne d'index.
 */
export function kopfAngaben(dossier) {
  const modell = (dossier && dossier.modell) || {};
  const kopf = modell.kopf || {};
  const erste = (feld) => { for (const a of modell.abschnitte1 || []) if (a && a[feld]) return String(a[feld]); return null; };
  const zeit = (z) => (z && z.datum ? { datum: z.datum, uhrzeit: z.uhrzeit || null } : null);
  return {
    betra: kopf.betra || null, betriebsstelle: erste("betriebsstelle"), strecke: erste("strecke"),
    gueltigVon: zeit(kopf.inKraft), gueltigBis: zeit(kopf.ausserKraft),
    lesung: (dossier && dossier.lesung) || 1, vorgaengerId: (dossier && dossier.vorgaenger && dossier.vorgaenger.id) || null,
    versionenGeprueft: ((dossier && dossier.versionen) || []).length,
    // Les plans que ce plan cite en 1.7 (lecture élargie) : seulement s'il y en a — une ligne d'avant reste la même.
    ...(Array.isArray(kopf.bezugPlaene) && kopf.bezugPlaene.length ? { bezugPlaene: kopf.bezugPlaene.map(String) } : {}),
  };
}

// M3 c3ox (29.11) : un instant SANS fuseau se lit en UTC (on ajoute « Z »), comme `instantTag` (kraftstoff/belegStellvertretend.js) ; un jour seul, une Date et un illisible passent tels quels.
function c3oxUtc(x) { if (x instanceof Date) return x; const s = String(x == null ? "" : x).trim(); return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s) ? s + "Z" : s; }
