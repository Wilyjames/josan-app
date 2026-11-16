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
// ============================================================
import { planen } from "./logic.js";
import { PARAMETER_WEITERE, regelwerkWeitere } from "./weitereProjektierungen.js";
import { PARAMETER, regelwerk } from "./regelwerk.js";

export const ZUSTAND = Object.freeze({ ENTWURF: "entwurf", ZUR_PRUEFUNG: "zur_pruefung", GEPRUEFT: "geprueft", EXPORTIERT: "exportiert" });

/** Ce qui empêche de sortir une feuille : à corriger, pas à acquitter. */
const SPERREND = new Set([
  "kein_sicherungsplan", "mehrere_massnahmen_angekreuzt", "keine_massnahme_angekreuzt", "geschwindigkeit_2_9_fehlt",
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
]);
/** Ce qui se lit sans rien demander. */
const NUR_INFO = new Set([
  "mehrere_blaetter_schutzgleis_nennen", "ausgabe_unbekannt", "fa_element_fehlt",
  "system_ohne_grenzen_geprueft", "systemgrenze_nicht_belegt", "profil_widerspruch_quellen", "atws_planung_handeinschaltung",
  "warngeber_aufstellregel_mehr", "ketten_ausschaltung_vorgesehen",
  // Rappels : la Betra décide, le module ne fait que calculer ou proposer.
  "weg_gleisquerung_frist_20", "sh2_aufstellung_nach_betra", "sh2_sperrgrenzen_aus_betra", "sh2_bahnhof_grenze_festlegen",
  "sh2_ausserhalb_tunnel", "el6_standort_nach_betra", "posten_wandern_mit", "posten_sicht_fehlt",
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
  + (typeof h.feld === "string" && h.feld ? `|${h.feld}` : "");

/** Les champs d'une voie que le planificateur peut saisir quand le PDF ne les donne pas. */
export const KORREKTUR_FELDER = Object.freeze(["vArbeitKmh", "vZulKmh", "kmVon", "kmBis", "massnahme", "raeumzeitS"]);
/** Les réglages d'un dossier. */
/** Les réglages d'un dossier : le sens du plan, le déclenchement quand la
 *  BzS laisse le choix, et tout paramètre du jeu de règles. */
/** Ce que le planificateur dit du chantier et que le SiPla ne porte pas : le
 *  système posé (systeme.js), le texte de 3.6, et les données des autres
 *  Projektierungen (weitereProjektierungen.js). */
export const DOSSIER_ANGABEN = Object.freeze([
  "systemProfil", "systemDetektor", "zentraleKm", "ausschaltstellen", "katastermaschine", "kennzeichnung36",
  "gleisWerte", "versicherte", "posten", "faOeffnungen", "sperrung", "tunnel", "oberleitung", "ort",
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
      if (feld === "kmVon" || feld === "kmBis") behoben.add(`km_fehlt|${g.art}${g.nr}`);
      if (feld === "massnahme") { behoben.add(`keine_massnahme_angekreuzt|${g.art}${g.nr}`); behoben.add(`mehrere_massnahmen_angekreuzt|${g.art}${g.nr}`); }
    }
    return neu;
  });
  return { ...modell, gleise, hinweise: (modell.hinweise || []).filter((h) => !behoben.has(hinweisSchluessel(h))) };
}

/** Le calcul du dossier : figé s'il est contrôlé, refait sinon. */
export function planVon(dossier, optionen = {}) {
  if (dossier.gepruefterPlan && (dossier.zustand === ZUSTAND.GEPRUEFT || dossier.zustand === ZUSTAND.EXPORTIERT)) return dossier.gepruefterPlan;
  return planen(modellMitKorrekturen(dossier.modell, dossier.korrekturen), { ...optionen, ...dossier.optionen });
}

/** Les alertes du dossier, chacune avec son espèce et son acquittement. */
export function hinweiseVon(dossier, optionen) {
  const quittiert = dossier.quittiert || {};
  return planVon(dossier, optionen).hinweise.map((h) => {
    const schluessel = hinweisSchluessel(h);
    return { ...h, schluessel, art: hinweisArt(h.code), quittiert: quittiert[schluessel] || null };
  });
}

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

/** Change un réglage du dossier (sens des km du plan, écart des Warngeber). */
export function optionSetzen(dossier, { feld, wert, akteur, zeit }) {
  if (!wer(akteur)) return { fehler: "akteur_fehlt" };
  if (!OPTION_FELDER.includes(feld)) return { fehler: "feld_unbekannt" };
  // Une valeur hors des bornes d'une règle officielle n'entre pas au dossier.
  if (PARAMETER[feld] && wert != null && regelwerk({ [feld]: wert }).verstoesse.length) return { fehler: "wert_ausserhalb_regel" };
  if (PARAMETER_WEITERE[feld] && wert != null && regelwerkWeitere({ [feld]: wert }).verstoesse.length) return { fehler: "wert_ausserhalb_regel" };
  const basis = geoeffnet(dossier, akteur, zeit);
  const neu = { ...basis, optionen: { ...basis.optionen, [feld]: wert }, planer: wer(akteur), geaendert: zeit };
  neu.spur = fadenMit(neu, "option_gesetzt", akteur, zeit, { feld, wert });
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
  if (dossier.planer && dossier.planer.id === pruefer.id) return { fehler: "planer_darf_nicht_pruefen" };
  if (ergebnis === "zurueck") {
    const motiv = String(grund || "").trim();
    if (!motiv) return { fehler: "grund_fehlt" };
    const neu = { ...dossier, zustand: ZUSTAND.ENTWURF, geaendert: zeit };
    neu.spur = fadenMit(neu, "zurueckgegeben", akteur, zeit, { grund: motiv });
    return { dossier: neu };
  }
  if (ergebnis !== "geprueft") return { fehler: "ergebnis_unbekannt" };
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

/** Ce que la feuille imprime dans ses cases « Planer » et « Planprüfer ». */
export function blattOptionen(dossier, { firma = "", datum = (zeit) => String(zeit || "").slice(0, 10) } = {}) {
  const zeile = (p, zeit) => (p ? { firma, name: p.name, datum: datum(zeit) } : null);
  const planZeit = [...(dossier.spur || [])].reverse().find((s) => s.aktion === "zur_pruefung");
  return {
    status: dossier.zustand,
    planer: dossier.zustand === ZUSTAND.ENTWURF ? null : zeile(dossier.planer, planZeit && planZeit.zeit),
    pruefer: dossier.pruefer ? zeile(dossier.pruefer, dossier.pruefer.zeit) : null,
  };
}
