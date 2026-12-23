// ============================================================
//  PROJEKTIERUNG · LE SIPLA SAISI À LA MAIN (calcul pur)
//
//  « Tous les chemins doivent être possibles » : quand le PDF est scanné,
//  abîmé, d'une autre version du Vordruck, ou qu'il n'existe pas encore, le
//  planificateur saisit le plan et obtient LE MÊME modèle que siplaModell.js.
//
//      formulaire (des textes, comme on les tape)  ⇄  modèle (siplaModell.js)
//
//  Trois règles :
//    · le modèle rendu a exactement la forme de celui du lecteur (mêmes clés,
//      mêmes types, mêmes alertes de lecture dans le même ordre) — le banc
//      fait l'aller-retour sur chaque plan de siplaFixture.js ; seule s'ajoute
//      la marque de provenance `herkunft` ;
//    · rien n'est deviné : un champ vide ou mal écrit vaut `null`, comme une
//      valeur que le PDF ne donne pas, et ressort en alerte ;
//    · un champ mal écrit est refusé avec sa phrase (hinweisTextManuell.js),
//      champ par champ ; ce qui est permis mais inhabituel (von km > bis km,
//      que le lecteur accepte aussi) ressort en Hinweis, pas en refus.
// ============================================================
import { TABELLE_KMH, QUELLE_4_3 } from "./annaeherungTabellen.js";
import { kmText } from "./schema.js";
import { kmWerte, raeumzeitLesen } from "./leseWerte.js";

/** D'où vient le modèle : saisi en entier, ou lu puis complété à la main. */
export const HERKUNFT = Object.freeze({ MANUELL: "manuell", ERGAENZT: "ergaenzt" });
export const istVonHand = (modell) => !!modell && (modell.herkunft === HERKUNFT.MANUELL || modell.herkunft === HERKUNFT.ERGAENZT);

/** Borne haute d'une vitesse saisie : la dernière colonne des tableaux de
 *  l'Annäherungsstrecke — au-delà, aucune règle du module ne calcule. */
export const V_GRENZE = Object.freeze({ minKmh: 0, maxKmh: TABELLE_KMH[TABELLE_KMH.length - 1], quelle: QUELLE_4_3 });

export const AUSGABEN = Object.freeze(["2.0", "2023"]);
export const ORTE = Object.freeze(["bahnhof", "freie_strecke"]);
export const ARTEN = Object.freeze(["fest", "wandernd", "punktuell"]);
export const LAGEN = Object.freeze(["im_gesperrten_agl", "im_nicht_gesperrten_agl", "neben_dem_gleis"]);
export const TEXT_NUMMERN = Object.freeze(["2.10", "2.11", "2.12", "2.13", "2.14", "2.15", "2.16"]);
/** Sous-cases d'une voie, dans l'ordre où le lecteur les pose. */
export const UNTER_FELDER = Object.freeze([
  "absperrposten", "sicherungspostenOhneWarnsystem", "hoechstens20", "warnungAtwsSipo", "wandernd",
  "ueberwachungsposten", "warngeberAufMaschinen", "asa", "besondere",
]);
export const GELEGENTLICH_FELDER = Object.freeze(["uvSperrung", "benachrichtigung", "erhoehungSicherheitsfrist"]);
/** Les lignes du tableau 3.1, telles que siplaModell.js les nomme. */
export const T31_FELDER = Object.freeze(["sperrung", "festeAbsperrung", "raeumzeit", "zuschlag", "frist", "annaeherungsstrecke", "signal", "arbeitsunterbrechung"]);
export const A3_TEXTE = Object.freeze(["3.2", "3.4", "3.5", "anlagen"]);
/** Nombre de mesures du catalogue : 7 en 2.1 (Arbeitsgleis), 8 en 2.2 (Nachbargleis). */
export const MASSNAHMEN_ANZAHL = Object.freeze({ agl: 7, ngl: 8 });
export const EINSCHALTUNGEN = Object.freeze(["handschalter", "technisch", "posten"]);

// ---- petits outils de texte ---------------------------------------------
const roh = (v) => (v == null ? "" : String(v));
const text = (v) => { const t = roh(v).trim(); return t === "" ? null : t; };
const ZAHL = /^-?\d+(,\d+)?$/;
/** « 12,400 » → 12.4 ; vide → null ; autre chose → undefined (mal écrit). */
export function zahlLesen(v) {
  const t = roh(v).trim();
  if (t === "") return null;
  return ZAHL.test(t) ? Number(t.replace(",", ".")) : undefined;
}
const zahl = (v) => { const n = zahlLesen(v); return n === undefined ? null : n; };
const zahlText = (n) => (typeof n === "number" && Number.isFinite(n) ? String(n).replace(".", ",") : "");
const kmAus = (n) => { const t = kmText(n); return t && zahlLesen(t) === n ? t : zahlText(n); };
const DATUM = /^(\d\d)\.(\d\d)\.(\d{4})$/;
const UHR = /^(([01]\d|2[0-3]):[0-5]\d|24:00)$/;   // « 24:00 » : la fin de journée telle que le Vordruck l'écrit
function datumGueltig(t) {
  const m = roh(t).trim().match(DATUM);
  if (!m) return false;
  const d = new Date(Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1])));
  return d.getUTCDate() === Number(m[1]) && d.getUTCMonth() === Number(m[2]) - 1;
}
const zeitpunkt = (datum, uhrzeit) => {
  const m = roh(datum).trim().match(DATUM);
  return m && datumGueltig(datum) && UHR.test(roh(uhrzeit).trim()) ? `${m[3]}-${m[2]}-${m[1]}T${roh(uhrzeit).trim()}` : null;
};

// ---- le formulaire vide -------------------------------------------------
export const leererPunkt = () => ({ km: "", laengeM: "", dauerMin: "", weg: "" });
export const leereMaschine = () => ({ anzahl: "", maschine: "", dbA: "" });
export const leereAnlage = () => ({ seite: "", zu: "Abschnitt 1", bilder: 0, pfade: 0, drehung: 0 });
export const leererAbschnitt1 = () => ({
  arbeiten: "", ort: "", nebenDemGleis: false, betriebsstelle: "", strecke: "", gleis: "", kmVon: "", kmBis: "",
  art: "", laengeM: "", fortschrittMProStd: "", punkte: [], dauer: "", beschaeftigte: "", raeumzeit: "", maschinen: [],
});
export const leeresGleis = (art = "ngl") => ({
  art: art === "agl" ? "agl" : "ngl", name: "", kmVon: "", kmBis: "", kmText: "",
  angekreuzt: [], unter: Object.fromEntries(UNTER_FELDER.map((k) => [k, false])),
  vZulKmh: "", vArbeitKmh: "", fahrten: "",
  lage: "", gelegentlich: Object.fromEntries(GELEGENTLICH_FELDER.map((k) => [k, false])), zusatzIn214: false,
  t31: Object.fromEntries(T31_FELDER.map((k) => [k, ""])),
});

/** Toutes les rubriques du Vordruck 132.0118V10 que le modèle porte. */
export function leeresFormular() {
  return {
    herkunft: HERKUNFT.MANUELL,
    kopf: { nummer: "", betra: "", inKraftDatum: "", inKraftUhrzeit: "", ausserKraftDatum: "", ausserKraftUhrzeit: "", eingang: "", ausgabe: "2.0" },
    abschnitte1: [leererAbschnitt1()],
    gleise: [leeresGleis("agl")],
    keinArbeitsgleis: false, keinNachbargleis: false,
    sicherungsunternehmen: "",
    // Une chaîne (même vide) : la rubrique existe. `null` : le plan lu ne la portait pas.
    texte: Object.fromEntries(TEXT_NUMMERN.map((k) => [k, ""])),
    tabelle31: { vorhanden: false, weitere: {} },
    abschnitt3: { vorhanden: false, nebenDemGleis: false, "3.2": "", "3.4": "", "3.5": "", anlagen: "" },
    anlagen: [],
    // N'est pas dans le modèle : c'est un réglage du dossier (optionenAusFormular).
    einschaltungWahl: "",
  };
}

// ---- ce que le formulaire ne montre pas ----------------------------------
/** Le lecteur connaît des champs que le formulaire n'a pas (Gleisabstand, Reduzierung, Weitere Angaben, cadre du
 *  Lageplan …). Chaque ligne les porte sous cette clé et les rend tels quels : ouvrir le formulaire pour un seul
 *  champ n'efface plus rien. Une ligne copiée ou neuve n'en a pas. */
const MEHR = "mehr";
const ohneFelder = (o, felder) => Object.fromEntries(Object.entries(o || {}).filter(([k, v]) => !felder.includes(k) && v !== undefined));
const KOPF_FELDER = ["nummer", "betra", "inKraft", "ausserKraft", "eingang", "ausgabe"];
// `laengeText` : le texte illisible d'une longueur ; le formulaire donne maintenant le nombre.
const A1_FELDER = ["arbeiten", "ort", "nebenDemGleis", "betriebsstelle", "strecke", "gleis", "kmVon", "kmBis", "art", "laengeM", "laengeText", "fortschrittMProStd", "punkte", "dauer", "beschaeftigte", "raeumzeitText", "raeumzeitS", "maschinen"];
// `raeumzeitS` d'une voie est une saisie du dossier (KORREKTUR_FELDER) : elle y reste.
const GLEIS_FELDER = ["art", "nr", "name", "kmVon", "kmBis", "kmText", "massnahme", "angekreuzt", "unter", "vZulKmh", "vArbeitKmh", "fahrten", "lage", "gelegentlich", "zusatzIn214", "raeumzeitS"];
const ANLAGE_FELDER = ["seite", "zu", "bilder", "pfade", "drehung"];

// ---- modèle → formulaire ------------------------------------------------
/** Pré-remplit le formulaire d'une lecture (entière ou partielle). Ne modifie pas le modèle. */
export function formularAusModell(modell) {
  const f = leeresFormular();
  if (!modell || typeof modell !== "object") return f;
  f.herkunft = modell.herkunft === HERKUNFT.MANUELL ? HERKUNFT.MANUELL : HERKUNFT.ERGAENZT;
  const k = modell.kopf || {};
  f.kopf = {
    nummer: roh(k.nummer), betra: roh(k.betra),
    inKraftDatum: roh(k.inKraft && k.inKraft.datum), inKraftUhrzeit: roh(k.inKraft && k.inKraft.uhrzeit),
    ausserKraftDatum: roh(k.ausserKraft && k.ausserKraft.datum), ausserKraftUhrzeit: roh(k.ausserKraft && k.ausserKraft.uhrzeit),
    eingang: roh(k.eingang), ausgabe: roh(k.ausgabe),
    [MEHR]: ohneFelder(k, KOPF_FELDER),
  };
  f.abschnitte1 = (modell.abschnitte1 || []).map((a) => ({
    arbeiten: roh(a.arbeiten), ort: roh(a.ort), nebenDemGleis: !!a.nebenDemGleis,
    betriebsstelle: roh(a.betriebsstelle), strecke: roh(a.strecke), gleis: roh(a.gleis),
    kmVon: kmAus(a.kmVon), kmBis: kmAus(a.kmBis), art: roh(a.art),
    // La longueur d'une Arbeitsstelle ponctuelle se déduit de ses points.
    laengeM: a.art === "punktuell" ? "" : zahlText(a.laengeM), fortschrittMProStd: zahlText(a.fortschrittMProStd),
    punkte: (a.punkte || []).map((p) => ({ km: kmAus(p.km), laengeM: zahlText(p.laengeM), dauerMin: zahlText(p.dauerMin), weg: roh(p.weg) })),
    dauer: roh(a.dauer), beschaeftigte: roh(a.beschaeftigte), raeumzeit: roh(a.raeumzeitText),
    maschinen: (a.maschinen || []).map((m) => ({ anzahl: zahlText(m.anzahl), maschine: roh(m.maschine), dbA: zahlText(m.dbA) })),
    [MEHR]: ohneFelder(a, A1_FELDER),
  }));
  const t31 = modell.tabelle31 || null;
  const bekannt = new Set();
  f.gleise = (modell.gleise || []).map((g) => {
    const z = leeresGleis(g.art);
    const schluessel = `${g.art}${g.nr}`;
    bekannt.add(schluessel);
    const kreuze = Array.isArray(g.angekreuzt) ? g.angekreuzt : [];
    // Une mesure saisie en correction prime sur des cases illisibles.
    const eine = g.massnahme != null && !(kreuze.length === 1 && kreuze[0] === g.massnahme);
    z[MEHR] = ohneFelder(g, GLEIS_FELDER);
    Object.assign(z, {
      name: roh(g.name), kmVon: kmAus(g.kmVon), kmBis: kmAus(g.kmBis), kmText: roh(g.kmText), ...(g.kmAus ? { kmUrsprung: { von: g.kmVon, bis: g.kmBis } } : {}),
      angekreuzt: eine ? [g.massnahme] : [...kreuze],
      vZulKmh: zahlText(g.vZulKmh), vArbeitKmh: zahlText(g.vArbeitKmh),
      fahrten: g.fahrten === true ? "ja" : g.fahrten === false ? "nein" : "",
      lage: roh(g.lage), zusatzIn214: !!g.zusatzIn214,
    });
    for (const u of UNTER_FELDER) z.unter[u] = !!(g.unter && g.unter[u]);
    for (const u of GELEGENTLICH_FELDER) z.gelegentlich[u] = !!(g.gelegentlich && g.gelegentlich[u]);
    for (const u of T31_FELDER) z.t31[u] = roh(t31 && t31[schluessel] && t31[schluessel][u]);
    return z;
  });
  f.keinArbeitsgleis = !!modell.keinArbeitsgleis;
  f.keinNachbargleis = !!modell.keinNachbargleis;
  f.sicherungsunternehmen = roh(modell.sicherungsunternehmen);
  f.texte = Object.fromEntries(TEXT_NUMMERN.map((nr) => [nr, modell.texte && typeof modell.texte[nr] === "string" ? modell.texte[nr] : null]));
  // Une colonne de 3.1 sans bloc de voie : gardée telle quelle, jamais perdue.
  f.tabelle31 = { vorhanden: !!t31, weitere: Object.fromEntries(Object.entries(t31 || {}).filter(([s]) => !bekannt.has(s))) };
  const a3 = modell.abschnitt3;
  f.abschnitt3 = { vorhanden: !!a3, nebenDemGleis: !!(a3 && a3.nebenDemGleis), ...Object.fromEntries(A3_TEXTE.map((nr) => [nr, roh(a3 && a3[nr])])) };
  f.anlagen = (modell.anlagen || []).map((a) => ({ seite: zahlText(a.seite), zu: roh(a.zu), bilder: a.bilder || 0, pfade: a.pfade || 0, drehung: a.drehung || 0, [MEHR]: ohneFelder(a, ANLAGE_FELDER) }));
  f[MEHR] = { abschnitt2: modell.abschnitt2 ?? undefined, abschnitt5: modell.abschnitt5 ?? undefined, abschnitt3: a3 ? ohneFelder(a3, ["nebenDemGleis", ...A3_TEXTE]) : undefined };
  return f;
}

// ---- formulaire → modèle ------------------------------------------------
function abschnitt1Modell(a) {
  const art = ARTEN.includes(a.art) ? a.art : null;
  const punkte = art === "punktuell"
    ? (a.punkte || []).filter((p) => text(p.km) || text(p.laengeM) || text(p.dauerMin) || text(p.weg))
      .map((p) => ({ km: zahl(p.km), laengeM: zahl(p.laengeM), dauerMin: zahl(p.dauerMin), weg: text(p.weg) }))
    : [];
  const laengen = [...new Set(punkte.map((p) => p.laengeM))];
  const raeumzeitText = text(a.raeumzeit);
  return {
    ...(a[MEHR] || {}),
    arbeiten: text(a.arbeiten), ort: ORTE.includes(a.ort) ? a.ort : null, nebenDemGleis: !!a.nebenDemGleis,
    betriebsstelle: text(a.betriebsstelle), strecke: text(a.strecke), gleis: text(a.gleis),
    kmVon: zahl(a.kmVon), kmBis: zahl(a.kmBis),
    art,
    laengeM: art === "punktuell" ? (laengen.length === 1 ? laengen[0] : null) : art ? zahl(a.laengeM) : null,
    fortschrittMProStd: art === "wandernd" ? zahl(a.fortschrittMProStd) : null,
    punkte,
    dauer: text(a.dauer), beschaeftigte: text(a.beschaeftigte), raeumzeitText, raeumzeitS: raeumzeitLesen(raeumzeitText).s,
    maschinen: (a.maschinen || []).filter((m) => text(m.anzahl) || text(m.maschine) || text(m.dbA))
      .map((m) => ({ anzahl: zahl(m.anzahl), maschine: text(m.maschine), dbA: zahl(m.dbA) })),
  };
}


function gleisModell(z, nr, hinweise) {
  const art = z.art === "agl" ? "agl" : "ngl";
  const unter = {};
  for (const u of UNTER_FELDER) {
    // Les deux postes du numéro 8 n'existent qu'en 2.2.
    const nurNgl = u === "absperrposten" || u === "sicherungspostenOhneWarnsystem";
    if (z.unter && z.unter[u] && (art === "ngl" || !nurNgl)) unter[u] = true;
  }
  const acht = art === "ngl" && (unter.absperrposten || unter.sicherungspostenOhneWarnsystem);
  const kreuze = [...new Set([...(z.angekreuzt || []).map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= MASSNAHMEN_ANZAHL[art]), ...(acht ? [8] : [])])].sort((a, b) => a - b);
  const kmVon = zahl(z.kmVon);
  const kmBis = zahl(z.kmBis);
  // La ligne « km von/bis » du bloc : le texte tapé, sinon celui des deux km.
  const kmZeile = text(z.kmText) || (kmVon != null && kmBis != null ? `von km ${kmAus(kmVon)} bis km ${kmAus(kmBis)}` : null);
  const mehr = { ...(z[MEHR] || {}) };
  // « km aus Abschnitt 1 » ne vaut que tant que personne n'a écrit d'autres km.
  if (mehr.kmAus && !(z.kmUrsprung && kmVon === z.kmUrsprung.von && kmBis === z.kmUrsprung.bis)) delete mehr.kmAus;
  if (mehr.kmAus === "abschnitt_1") hinweise.push({ code: "km_aus_abschnitt_1", gleis: `${art}${nr}`, kmVon, kmBis });
  const g = {
    ...mehr,
    art, nr, name: text(z.name), kmVon, kmBis, kmText: kmZeile,
    massnahme: kreuze.length === 1 ? kreuze[0] : null, angekreuzt: kreuze, unter,
    vZulKmh: zahl(z.vZulKmh), vArbeitKmh: zahl(z.vArbeitKmh),
    fahrten: z.fahrten === "ja" ? true : z.fahrten === "nein" ? false : null,
  };
  if (kmWerte(g.kmText).length > 2) hinweise.push({ code: "km_mehrere_abschnitte", gleis: `${art}${nr}` });
  if (kreuze.length !== 1) hinweise.push({ code: kreuze.length ? "mehrere_massnahmen_angekreuzt" : "keine_massnahme_angekreuzt", gleis: `${art}${nr}` });
  if (art === "ngl") {
    g.lage = LAGEN.includes(z.lage) ? z.lage : null;
    g.gelegentlich = Object.fromEntries(GELEGENTLICH_FELDER.map((u) => [u, !!(z.gelegentlich && z.gelegentlich[u])]));
    g.zusatzIn214 = !!z.zusatzIn214;
  }
  return g;
}

/**
 * Le modèle d'un formulaire : même forme que siplaModell(), plus `herkunft`.
 * Ne refuse rien (un champ mal écrit vaut null) : le refus est `formularPruefen`.
 * @returns {{kopf:object, abschnitte1:Array, gleise:Array, keinArbeitsgleis:boolean, keinNachbargleis:boolean,
 *            sicherungsunternehmen:string|null, texte:object, tabelle31:object|null, abschnitt3:object|null,
 *            anlagen:Array, hinweise:Array, herkunft:string}}
 */
export function modellAusFormular(formular) {
  const f = formular || leeresFormular();
  const hinweise = [];
  const k = f.kopf || {};
  const paar = (datum, uhrzeit) => (datumGueltig(datum) && UHR.test(roh(uhrzeit).trim()) ? { datum: roh(datum).trim(), uhrzeit: roh(uhrzeit).trim() } : null);
  const kopf = {
    ...(k[MEHR] || {}),
    nummer: text(k.nummer), betra: text(k.betra),
    inKraft: paar(k.inKraftDatum, k.inKraftUhrzeit), ausserKraft: paar(k.ausserKraftDatum, k.ausserKraftUhrzeit),
    eingang: datumGueltig(k.eingang) ? roh(k.eingang).trim() : null,
    ausgabe: AUSGABEN.includes(k.ausgabe) ? k.ausgabe : null,
  };
  if (!kopf.nummer) hinweise.push({ code: "kein_sicherungsplan" });
  if (kopf.nummer && !kopf.ausgabe) hinweise.push({ code: "ausgabe_unbekannt" });

  const abschnitte1 = (f.abschnitte1 || []).map(abschnitt1Modell);
  const zaehler = { agl: 0, ngl: 0 };
  const zeilen = f.gleise || [];
  const gleise = zeilen.map((z) => { const art = z.art === "agl" ? "agl" : "ngl"; zaehler[art] += 1; return gleisModell(z, zaehler[art], hinweise); });
  for (const g of gleise) {
    const s = `${g.art}${g.nr}`;
    if (g.massnahme === 5 && g.vArbeitKmh == null) hinweise.push({ code: "geschwindigkeit_2_9_fehlt", gleis: s });
    if (g.massnahme === 5 && g.kmVon == null) hinweise.push({ code: "km_fehlt", gleis: s });
  }

  const texte = {};
  for (const nr of TEXT_NUMMERN) if (f.texte && typeof f.texte[nr] === "string") texte[nr] = f.texte[nr];

  let tabelle31 = null;
  if (f.tabelle31 && f.tabelle31.vorhanden) {
    tabelle31 = {};
    gleise.forEach((g, i) => {
      const spalte = {};
      for (const u of T31_FELDER) { const w = text(zeilen[i].t31 && zeilen[i].t31[u]); if (w != null) spalte[u] = w; }
      if (Object.keys(spalte).length) tabelle31[`${g.art}${g.nr}`] = spalte;
    });
    for (const [s, spalte] of Object.entries(f.tabelle31.weitere || {})) if (!tabelle31[s]) tabelle31[s] = spalte;
  }

  const a3 = f.abschnitt3;
  const abschnitt3 = a3 && a3.vorhanden
    ? { ...((f[MEHR] || {}).abschnitt3 || {}), nebenDemGleis: !!a3.nebenDemGleis, "3.2": text(a3["3.2"]), "3.4": text(a3["3.4"]), "3.5": text(a3["3.5"]), anlagen: text(a3.anlagen) }
    : null;

  const anlagen = (f.anlagen || []).map((a) => ({ ...(a[MEHR] || {}), seite: zahl(a.seite), zu: text(a.zu) || "Sicherungsplan", bilder: a.bilder || 0, pfade: a.pfade || 0, drehung: a.drehung || 0 }));

  return {
    kopf, abschnitte1, gleise, keinArbeitsgleis: !!f.keinArbeitsgleis, keinNachbargleis: !!f.keinNachbargleis,
    sicherungsunternehmen: text(f.sicherungsunternehmen),
    texte, tabelle31, abschnitt3, anlagen, hinweise,
    ...(f[MEHR] && f[MEHR].abschnitt2 ? { abschnitt2: f[MEHR].abschnitt2 } : {}), ...(f[MEHR] && f[MEHR].abschnitt5 ? { abschnitt5: f[MEHR].abschnitt5 } : {}),
    herkunft: f.herkunft === HERKUNFT.ERGAENZT ? HERKUNFT.ERGAENZT : HERKUNFT.MANUELL,
  };
}

/** Ce que le formulaire dit et qui n'est pas dans le modèle : des réglages du
 *  dossier, à poser par `optionSetzen` (l'Einschaltung, quand la BzS la laisse ouverte). */
export function optionenAusFormular(formular) {
  const wahl = formular && formular.einschaltungWahl;
  return EINSCHALTUNGEN.includes(wahl) ? { einschaltungWahl: wahl } : {};
}

// ---- le contrôle, champ par champ ---------------------------------------
/**
 * @returns {{ok:boolean, fehler:Array<{code:string, feld:string}>, hinweise:Array<{code:string, feld:string}>}}
 * `feld` est le chemin du champ (« kopf.nummer », « gleise.1.kmVon ») : l'écran
 * pose la phrase (MANUELL_TEXT[code]) sous ce champ. `fehler` bloque, `hinweise` non.
 */
export function formularPruefen(formular) {
  const f = formular || leeresFormular();
  const fehler = [];
  const hinweise = [];
  const nein = (code, feld, mehr) => fehler.push({ code, feld, ...mehr });
  const zahlFeld = (wert, feld, code = "zahl_format") => { const n = zahlLesen(wert); if (n === undefined) nein(code, feld); return n; };
  const kmFeld = (wert, feld) => { const n = zahlFeld(wert, feld, "km_format"); if (typeof n === "number" && n < 0) nein("km_format", feld); return n; };
  const nichtNegativ = (wert, feld) => { const n = zahlFeld(wert, feld); if (typeof n === "number" && n < 0) nein("zahl_negativ", feld); return n; };
  const vFeld = (wert, feld) => {
    const n = zahlFeld(wert, feld, "geschwindigkeit_format");
    if (typeof n === "number" && (n < V_GRENZE.minKmh || n > V_GRENZE.maxKmh)) nein("geschwindigkeit_ausserhalb", feld, { minKmh: V_GRENZE.minKmh, maxKmh: V_GRENZE.maxKmh, quelle: V_GRENZE.quelle });
    return n;
  };

  const k = f.kopf || {};
  if (!text(k.nummer)) nein("nummer_fehlt", "kopf.nummer");
  else if (/\s/.test(roh(k.nummer).trim())) nein("nummer_format", "kopf.nummer");
  if (roh(k.ausgabe) !== "" && !AUSGABEN.includes(k.ausgabe)) nein("ausgabe_unbekannt_wert", "kopf.ausgabe");
  for (const [d, u] of [["inKraftDatum", "inKraftUhrzeit"], ["ausserKraftDatum", "ausserKraftUhrzeit"]]) {
    const hatD = text(k[d]);
    const hatU = text(k[u]);
    if (hatD && !datumGueltig(k[d])) nein("datum_format", `kopf.${d}`);
    if (hatU && !UHR.test(hatU)) nein("uhrzeit_format", `kopf.${u}`);
    if (hatD && !hatU) nein("uhrzeit_fehlt", `kopf.${u}`);
    if (hatU && !hatD) nein("datum_fehlt", `kopf.${d}`);
  }
  if (text(k.eingang) && !datumGueltig(k.eingang)) nein("datum_format", "kopf.eingang");
  const ab = zeitpunkt(k.inKraftDatum, k.inKraftUhrzeit);
  const bis = zeitpunkt(k.ausserKraftDatum, k.ausserKraftUhrzeit);
  if (ab && bis && ab > bis) nein("gueltigkeit_von_nach_bis", "kopf.ausserKraftDatum");

  (f.abschnitte1 || []).forEach((a, i) => {
    const p = `abschnitte1.${i}`;
    const von = kmFeld(a.kmVon, `${p}.kmVon`);
    const b = kmFeld(a.kmBis, `${p}.kmBis`);
    // Le Vordruck écrit l'Arbeitsstelle de von à bis ; l'inverse se lit, mais se signale.
    if (typeof von === "number" && typeof b === "number" && von > b) hinweise.push({ code: "km_von_groesser_bis", feld: `${p}.kmVon` });
    if (roh(a.ort) !== "" && !ORTE.includes(a.ort)) nein("auswahl_unbekannt", `${p}.ort`);
    if (roh(a.art) !== "" && !ARTEN.includes(a.art)) nein("auswahl_unbekannt", `${p}.art`);
    nichtNegativ(a.laengeM, `${p}.laengeM`);
    nichtNegativ(a.fortschrittMProStd, `${p}.fortschrittMProStd`);
    (a.punkte || []).forEach((q, n) => { kmFeld(q.km, `${p}.punkte.${n}.km`); nichtNegativ(q.laengeM, `${p}.punkte.${n}.laengeM`); nichtNegativ(q.dauerMin, `${p}.punkte.${n}.dauerMin`); });
    (a.maschinen || []).forEach((m, n) => { nichtNegativ(m.anzahl, `${p}.maschinen.${n}.anzahl`); nichtNegativ(m.dbA, `${p}.maschinen.${n}.dbA`); });
    // « gesperrt » est une Räumzeit valable ; un nombre seul, sans « s », ne se lit pas.
    if (/^\d+([.,]\d+)?$/.test(roh(a.raeumzeit).trim())) nein("raeumzeit_einheit", `${p}.raeumzeit`);
  });

  const zeilen = f.gleise || [];
  const namen = new Map();
  const hat = { agl: false, ngl: false };
  zeilen.forEach((z, i) => {
    const p = `gleise.${i}`;
    const art = z.art === "agl" ? "agl" : "ngl";
    hat[art] = true;
    if (z.art !== "agl" && z.art !== "ngl") nein("auswahl_unbekannt", `${p}.art`);
    const name = text(z.name);
    if (!name) nein("gleis_name_fehlt", `${p}.name`);
    else {
      const s = `${art}|${name.toLowerCase().replace(/\s+/g, " ")}`;
      if (namen.has(s)) nein("gleis_doppelt", `${p}.name`, { erstes: namen.get(s) }); else namen.set(s, p);
    }
    const von = kmFeld(z.kmVon, `${p}.kmVon`);
    const b = kmFeld(z.kmBis, `${p}.kmBis`);
    if ((von == null) !== (b == null) && von !== undefined && b !== undefined) nein("km_nur_eine_seite", `${p}.${von == null ? "kmVon" : "kmBis"}`);
    if (typeof von === "number" && typeof b === "number" && von > b) hinweise.push({ code: "km_von_groesser_bis", feld: `${p}.kmVon` });
    const vZul = vFeld(z.vZulKmh, `${p}.vZulKmh`);
    const vArbeit = vFeld(z.vArbeitKmh, `${p}.vArbeitKmh`);
    if (typeof vZul === "number" && typeof vArbeit === "number" && vArbeit > vZul) nein("geschwindigkeit_ueber_vzul", `${p}.vArbeitKmh`);
    if (roh(z.fahrten) !== "" && z.fahrten !== "ja" && z.fahrten !== "nein") nein("auswahl_unbekannt", `${p}.fahrten`);
    if (art === "ngl" && roh(z.lage) !== "" && !LAGEN.includes(z.lage)) nein("auswahl_unbekannt", `${p}.lage`);
    const kreuze = (z.angekreuzt || []).map(Number);
    if (kreuze.some((n) => !Number.isInteger(n) || n < 1 || n > MASSNAHMEN_ANZAHL[art])) nein("massnahme_unbekannt", `${p}.angekreuzt`);
    if (art === "agl" && z.unter && (z.unter.absperrposten || z.unter.sicherungspostenOhneWarnsystem)) nein("massnahme_unbekannt", `${p}.angekreuzt`);
  });
  if (f.keinArbeitsgleis && hat.agl) nein("kein_agl_aber_zeile", "keinArbeitsgleis");
  if (f.keinNachbargleis && hat.ngl) nein("kein_ngl_aber_zeile", "keinNachbargleis");
  if (!zeilen.length && !(f.keinArbeitsgleis && f.keinNachbargleis)) nein("gleise_fehlen", "gleise");

  (f.anlagen || []).forEach((a, i) => {
    const n = zahlFeld(a.seite, `anlagen.${i}.seite`);
    if (typeof n === "number" && (!Number.isInteger(n) || n < 1)) nein("seite_format", `anlagen.${i}.seite`);
  });
  if (roh(f.einschaltungWahl) !== "" && !EINSCHALTUNGEN.includes(f.einschaltungWahl)) nein("auswahl_unbekannt", "einschaltungWahl");
  return { ok: fehler.length === 0, fehler, hinweise };
}

/** La porte de l'écran : un modèle, ou les refus champ par champ. */
export function fertigstellen(formular) {
  const pruefung = formularPruefen(formular);
  if (!pruefung.ok) return { fehler: pruefung.fehler, hinweise: pruefung.hinweise };
  return { modell: modellAusFormular(formular), optionen: optionenAusFormular(formular), hinweise: pruefung.hinweise };
}

// ---- les gestes du tableau des voies (purs) ------------------------------
export const gleisDazu = (formular, art) => ({ ...formular, gleise: [...(formular.gleise || []), leeresGleis(art)] });
export const gleisWeg = (formular, index) => ({ ...formular, gleise: (formular.gleise || []).filter((_, i) => i !== index) });
/** La copie se pose sous son modèle, sans nom : deux voies de même nom sont refusées. */
export function gleisDoppeln(formular, index) {
  const zeilen = formular.gleise || [];
  if (!zeilen[index]) return formular;
  const kopie = { ...JSON.parse(JSON.stringify(zeilen[index])), name: "" };
  delete kopie[MEHR]; delete kopie.kmUrsprung;
  return { ...formular, gleise: [...zeilen.slice(0, index + 1), kopie, ...zeilen.slice(index + 1)] };
}
/** Les pas d'un chemin. Les textes du Vordruck portent un point dans leur NOM (« texte.2.14 », « abschnitt3.3.4 ») :
 *  coupé au point, ce champ s'affichait vide et la saisie se perdait (23.12.2026). */
export function pfadTeile(pfad) {
  const m = /^(texte|abschnitt3)\.(\d+\.\d+)$/.exec(String(pfad));
  return m ? [m[1], m[2]] : String(pfad).split(".");
}
/** Pose une valeur à un chemin (« gleise.1.unter.asa ») sans toucher l'original. */
export function feldSetzen(formular, pfad, wert) {
  const teile = pfadTeile(pfad);
  const kopie = (ziel, i) => {
    const s = Array.isArray(ziel) ? Number(teile[i]) : teile[i];
    const neu = Array.isArray(ziel) ? [...ziel] : { ...(ziel || {}) };
    neu[s] = i === teile.length - 1 ? wert : kopie(neu[s], i + 1);
    return neu;
  };
  return kopie(formular, 0);
}
