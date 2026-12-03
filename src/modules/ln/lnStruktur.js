// ============================================================
//  LN · LA NOUVELLE STRUCTURE (M9, 03.12, lot LN-STRUKTUR B ; ordre de la propriétaire via M3 : « Le module LN est trop
//  touffu… optimise, tout doit être mieux structuré pour améliorer le LN-Manager »). Spec : bus travail/M3/LN-STRUKTUR-1203.md.
//  Clé client `ln:struktur_1203` — AUS (absente, autre valeur, carte illisible) : l'écran d'aujourd'hui, à l'octet.
//
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge. Il dit :
//   · les CINQ zones (Zu prüfen · Fehlend · Abrechnung · Woche · Archiv) et, pour chacune, les onglets d'hier qu'elle
//     porte (`segs`) — chaque onglet d'hier a UNE zone (table `SEG_ZONE`, pour lnZiel, les cloches, la recherche) ;
//   · la LIGNE DE TÊTE : quatre chiffres, calculés sur ce que la vue a déjà (bilanz, boxBilanz, rgBilanz, la file) ;
//   · la FILE « Zu prüfen » : les LN reçus à décider, une fois chacun — les cartes eingereicht (07, ⇄), les envois des
//     Mitarbeiter (« Neue LN von MA », même source que ⇄) et l'Eingang du Postfach, DÉDOUBLONNÉS par fichier et par box.
//  PAIE : rien ici ne lit un taux, un montant ou la Zeiterfassung ; la file et la tête ne portent que des compteurs de LN.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const LN_STRUKTUR_SCHALTER = "ln:struktur_1203";
let ERZWUNGEN;   // undefined = la carte read_from ; true/false = forcé par un banc
/** Banc seulement : true/false force, null rend la main à la carte read_from. */
export function lnStrukturSetzen(an) { ERZWUNGEN = an == null ? undefined : !!an; }
/** AN : la nouvelle structure. Absent, autre valeur, carte illisible : AUS. */
export function lnStrukturAn() {
  if (ERZWUNGEN !== undefined) return ERZWUNGEN;
  try { return schalterAn(LN_STRUKTUR_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v).trim());
const zahl = (v) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);

// ------------------------------------------------------------
//  LES CINQ ZONES
// ------------------------------------------------------------
//  `segs` : les sous-onglets de la zone, dans l'ordre (le premier = l'entrée de la zone). Quatre sont NEUFS (rendus par
//  LnStrukturSicht) : « pruefen » (la file), « fehlend » (les boxes sans LN, jours manquants en puces), « re » (RE setzen
//  par jour), « entscheidungen » (les décisions prises). Les autres sont les onglets d'hier, rendus TELS QUELS.
//  « offen » (la file par jour d'hier) et « zeitraum » (06) n'ont plus d'onglet : ils mènent à « pruefen » et « fehlend »
//  (`segAn`), qui portent leurs cartes — reçues d'un côté, manquantes de l'autre, RE à part.
export const LN_ZONEN = Object.freeze([
  { id: "pruefen", icon: "inbox", ic: "📥", titel: "Zu prüfen", unter: "Eingegangene Leistungsnachweise annehmen oder ablehnen.",
    segs: ["pruefen"] },
  { id: "fehlend", icon: "link", ic: "🔎", titel: "Fehlend", unter: "Baustellen, für die noch ein Leistungsnachweis fehlt.",
    segs: ["fehlend"] },
  { id: "abrechnung", icon: "euro", ic: "🧾", titel: "Abrechnung", unter: "RE setzen, Rechnungen, Tankbelege.",
    segs: ["re", "rechnung", "tankbelege"] },
  { id: "woche", icon: "send", ic: "🗓", titel: "Woche", unter: "Präsenz, Vorbereitung, Ausgabe ↔ Rückgabe.",
    segs: ["praesenz", "lnw", "ar"] },
  { id: "archiv", icon: "verlauf", ic: "🗄", titel: "Archiv", unter: "Postfach, Dateien, Verlauf, Qualität, Entscheidungen.",
    segs: ["postfach", "dateien", "verlauf", "qualitaet", "entscheidungen", "kanal", "dossier", "klassisch"] },
]);
export const LN_ZONE_START = "pruefen";
/** Les sous-onglets NEUFS (rendus par LnStrukturSicht). */
export const LN_SEGS_NEU = Object.freeze(["pruefen", "fehlend", "re", "entscheidungen"]);
/** Les onglets d'hier, tous (l'inventaire : un banc les relit dans le code de la vue). */
export const LN_SEGS_HEUTE = Object.freeze(["ar", "zeitraum", "offen", "praesenz", "rechnung", "tankbelege", "lnw",
  "postfach", "kanal", "qualitaet", "dateien", "verlauf", "dossier", "klassisch"]);
/** Un onglet d'hier (lnZiel, cloche, recherche, LnKopf) → son sous-onglet sous AN. */
const NACH_AN = Object.freeze({ offen: "pruefen", zeitraum: "fehlend" });
export const segAn = (seg) => NACH_AN[txt(seg)] || (LN_SEGS_HEUTE.includes(txt(seg)) || LN_SEGS_NEU.includes(txt(seg)) ? txt(seg) : "pruefen");
/** Chaque onglet (d'hier et neuf) → sa zone. */
export const SEG_ZONE = Object.freeze(Object.fromEntries([...LN_SEGS_HEUTE, ...LN_SEGS_NEU].map((s) => [s, LN_ZONEN.find((z) => z.segs.includes(segAn(s))).id])));
/** La zone d'un onglet ; inconnu → l'entrée (Zu prüfen). */
export const zoneVonSeg = (seg) => SEG_ZONE[txt(seg)] || LN_ZONE_START;
/** Le libellé d'un sous-onglet neuf (les autres : LN_REITER_LABEL d'hier). */
export const LN_NEU_LABEL = Object.freeze({ pruefen: "Zu prüfen", fehlend: "Fehlend", re: "RE setzen", entscheidungen: "Entscheidungen" });
/** Les sous-onglets d'une zone, filtrés par ce qui existe (dossier, klassisch : seulement s'ils sont montés). */
export function zoneSegs(zoneId, da = () => true) {
  const z = LN_ZONEN.find((x) => x.id === zoneId);
  return z ? z.segs.filter((s) => da(s)) : [];
}
/** L'onglet d'entrée d'une zone. */
export const zoneStartSeg = (zoneId, da) => zoneSegs(zoneId, da)[0] || LN_ZONE_START;

// ------------------------------------------------------------
//  LA LIGNE DE TÊTE — quatre chiffres cliquables
// ------------------------------------------------------------
/** → { pruefen, fehlend, abrechnung, woche: { komplett, gesamt } } ; `laedt` : les compteurs ne sont pas encore là.
 *  pruefen : la file dédoublonnée (sinon le compte de la vue) ; fehlend : les Baustellenboxen sans LN (boxBilanz) ;
 *  abrechnung : les Rechnungen à poser (rgBilanz : vorschlag + manuell) et les Tage ohne RE ; woche : Tage komplett. */
export function kopfZahlen({ bilanz = {}, boxBilanz = {}, rgBilanz = {}, pruefenAnzahl = null } = {}) {
  const b = bilanz || {}; const bb = boxBilanz || {}; const rg = rgBilanz || {};
  return {
    pruefen: pruefenAnzahl != null ? zahl(pruefenAnzahl) : zahl(b.zuPruefen),
    fehlend: zahl(bb.ohneLn),
    abrechnung: zahl(rg.vorschlag) + zahl(rg.manuell) + zahl(b.ohneRe),
    woche: { komplett: zahl(b.komplett), gesamt: zahl(b.gesamt) },
  };
}

// ------------------------------------------------------------
//  LA FILE « ZU PRÜFEN » — une fois chaque document
// ------------------------------------------------------------
/** Les fichiers d'un rec / d'une entrée / d'un dossier (`fileId` seul, ou `dateien[].fileId`). */
export function dateiIds(x) {
  if (!x || typeof x !== "object") return [];
  const rec = x.rec && typeof x.rec === "object" ? x.rec : x;
  const liste = Array.isArray(rec.dateien) && rec.dateien.length ? rec.dateien.map((d) => d && d.fileId) : [rec.fileId];
  return [...new Set(liste.map(txt).filter(Boolean))];
}

/**
 * La file : `liste` (mgmt.liste, les jours de la semaine), `maAnfragen` (ar.maAnfragen, par box), `dossiers` (l'Eingang du
 * Postfach, déjà filtré sur « offen » par l'appelant ou non : seuls les offen comptent ici, `offen(d)`).
 * → { karten: [entrée] (eingereicht, une par jour), anfragen: [anfrage] (une box de MA dont AUCUN jour n'est déjà une
 *     carte), dossiers: [dossier] (un document du Postfach dont AUCUN fichier n'est déjà une carte), anzahl, doppelt }.
 * `doppelt` : combien de lignes la dédoublonnage a retirées (le banc le mesure).
 */
export function zuPruefenFile({ liste = [], maAnfragen = [], dossiers = [], offen = () => true } = {}) {
  const karten = (Array.isArray(liste) ? liste : []).filter((e) => e && e.lnStatus === "eingereicht");
  const keys = new Set(); const kartenOhneDoppel = [];
  let doppelt = 0;
  for (const e of karten) {
    const k = txt(e.key);
    if (k && keys.has(k)) { doppelt += 1; continue; }
    if (k) keys.add(k);
    kartenOhneDoppel.push(e);
  }
  const dateien = new Set(kartenOhneDoppel.flatMap(dateiIds));
  // la box d'un jour : « semaine|bi|jour » → « semaine|bi|box » (management.js : lnKey / boxKey)
  const boxMitKarte = new Set(kartenOhneDoppel.map((e) => (txt(e.key).includes("|") ? txt(e.key).replace(/\|[^|]*$/, "|box") : "")).filter(Boolean));
  const anfragen = [];
  for (const a of Array.isArray(maAnfragen) ? maAnfragen : []) {
    if (!a) continue;
    const bk = txt(a.box && a.box.key);
    const tage = a.box && Array.isArray(a.box.tage) ? a.box.tage.map((t) => txt(t && t.key)).filter(Boolean) : [];
    const ids = [...new Set([...dateiIds(a.box), ...dateiIds(a.box && a.box.boxRec)])];   // la box porte son fichier dans boxRec
    if ((bk && boxMitKarte.has(bk)) || tage.some((t) => keys.has(t)) || ids.some((f) => dateien.has(f))) { doppelt += 1; continue; }
    ids.forEach((f) => dateien.add(f));
    anfragen.push(a);
  }
  const ds = [];
  for (const d of Array.isArray(dossiers) ? dossiers : []) {
    if (!d || !offen(d)) continue;
    const ids = dateiIds(d);
    if (ids.some((f) => dateien.has(f))) { doppelt += 1; continue; }
    ids.forEach((f) => dateien.add(f));
    ds.push(d);
  }
  return { karten: kartenOhneDoppel, anfragen, dossiers: ds, anzahl: kartenOhneDoppel.length + anfragen.length + ds.length, doppelt };
}

/** Les cartes de la file, groupées Baustelle → jour (l'ordre de la liste d'entrée est gardé dans chaque groupe). */
export function nachBaustelle(karten = []) {
  const m = new Map();
  for (const e of karten) {
    const k = txt(e.bi != null ? `b${e.bi}` : e.title) || "?";
    if (!m.has(k)) m.set(k, { key: k, titel: txt(e.title || e.baustelle) || "—", eintraege: [] });
    m.get(k).eintraege.push(e);
  }
  return [...m.values()];
}

/** Les fichiers déjà dans la file (cartes, envois de MA — leur box ou son boxRec —, retours signés) : l'Eingang du Postfach
 *  ne les remontre pas (`ohneDateien`). */
export function ausDateien(file, zurueckDossiers = null) {
  const f = file || {};
  return new Set([
    ...(Array.isArray(f.karten) ? f.karten : []).flatMap(dateiIds),
    ...(Array.isArray(f.anfragen) ? f.anfragen : []).flatMap((a) => [...dateiIds(a && a.box), ...dateiIds(a && a.box && a.box.boxRec)]),
    ...(Array.isArray(zurueckDossiers) ? zurueckDossiers : []).flatMap(dateiIds),
  ]);
}

/** L'Eingang du Postfach monté dans « Zu prüfen » : les dossiers dont un fichier est DÉJÀ dans la file (carte, envoi de MA)
 *  sont retirés de la lecture. Sans ensemble (ou vide) : la lecture telle quelle — le même objet, rien ne bouge à AUS. */
export function ohneDateien(lesung, aus) {
  if (!aus || !aus.size || !lesung || !Array.isArray(lesung.dossiers)) return lesung;
  return { ...lesung, dossiers: lesung.dossiers.filter((d) => !dateiIds(d).some((f) => aus.has(f))) };
}

/** Les ancres que les onglets d'hier portaient — elles restent sur le même onglet. */
export const LN_STRUKTUR_ANKER = Object.freeze({
  ar: "ln-volet-ausgabe-rueckgabe", praesenz: "ln-volet-praesenz", postfach: "ln-volet-postfach", dossier: "ln-volet-dossier",
});

/** Le prochain pas (LnKopf d'hier : `ln.kopf-schritt`) : la file si elle n'est pas vide, sinon ce qui manque. */
export function kopfSchritt(z, laedt) {
  if (laedt || !z) return null;
  if (z.pruefen > 0) return "pruefen";
  if (z.fehlend > 0) return "fehlend";
  return null;
}
