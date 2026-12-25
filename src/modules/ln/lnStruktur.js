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
import { lnRecAkzeptiert } from "./logic.js";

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
//  25.12.2026 (ordre du Chef : « tout doit être remis comme c'était avant ») : « offen » (Nach Tag) et « zeitraum » (Ohne LN)
//  ont de nouveau leur onglet, à côté de la file neuve. Seul un LIEN (cloche, recherche) mène encore à la file neuve (`zielSeg`).
export const LN_ZONEN = Object.freeze([
  { id: "pruefen", icon: "inbox", ic: "📥", titel: "Zu prüfen", unter: "Eingegangene Leistungsnachweise annehmen oder ablehnen.",
    segs: ["pruefen", "offen", "projekte"] },   // 24.12.2026 (Chef) : « projekte » = les LN préparés des projets Büro, à un clic (avant : Archiv › Postfach › Projekte)
  { id: "ausgabe", icon: "send", ic: "⇄", titel: "Ausgabe · Rückgabe", unter: "Ausgabe, Eingang, Bearbeitung und Zuordnung, Woche für Woche.",
    segs: ["ar"] },   // 25.12.2026 (Chef) : de nouveau sa propre entrée, avec son nombre (hier : troisième sous-onglet de « Woche »)
  { id: "fehlend", icon: "link", ic: "🔎", titel: "Fehlend", unter: "Baustellen, für die noch ein Leistungsnachweis fehlt.",
    segs: ["fehlend", "zeitraum"] },
  { id: "abrechnung", icon: "euro", ic: "🧾", titel: "Abrechnung", unter: "RE setzen, Rechnungen, Tankbelege.",
    segs: ["re", "rechnung", "tankbelege"] },
  { id: "woche", icon: "plan", ic: "🗓", titel: "Woche", unter: "Präsenz und Vorbereitung.",
    segs: ["praesenz", "lnw"] },
  { id: "archiv", icon: "verlauf", ic: "🗄", titel: "Archiv", unter: "Postfach, Dateien, Verlauf, Qualität, Entscheidungen.",
    segs: ["postfach", "dateien", "verlauf", "qualitaet", "entscheidungen", "kanal", "dossier", "klassisch"] },
]);
export const LN_ZONE_START = "pruefen";
/** Les sous-onglets NEUFS (rendus par LnStrukturSicht). */
export const LN_SEGS_NEU = Object.freeze(["pruefen", "projekte", "fehlend", "re", "entscheidungen"]);
/** Les onglets d'hier, tous (l'inventaire : un banc les relit dans le code de la vue). */
export const LN_SEGS_HEUTE = Object.freeze(["ar", "zeitraum", "offen", "praesenz", "rechnung", "tankbelege", "lnw",
  "postfach", "kanal", "qualitaet", "dateien", "verlauf", "dossier", "klassisch"]);
/** Un LIEN (lnZiel, cloche, recherche) vers « Nach Tag » / « Ohne LN » → la file qui ouvre la carte de n'importe quel jour, même décidé. */
const NACH_ZIEL = Object.freeze({ offen: "pruefen", zeitraum: "fehlend" });
export const zielSeg = (seg) => NACH_ZIEL[txt(seg)] || segAn(seg);
/** Un onglet connu reste lui-même ; un inconnu → l'entrée. */
export const segAn = (seg) => (LN_SEGS_HEUTE.includes(txt(seg)) || LN_SEGS_NEU.includes(txt(seg)) ? txt(seg) : "pruefen");
/** Chaque onglet (d'hier et neuf) → sa zone. */
export const SEG_ZONE = Object.freeze(Object.fromEntries([...LN_SEGS_HEUTE, ...LN_SEGS_NEU].map((s) => [s, LN_ZONEN.find((z) => z.segs.includes(segAn(s))).id])));
/** La zone d'un onglet ; inconnu → l'entrée (Zu prüfen). */
export const zoneVonSeg = (seg) => SEG_ZONE[txt(seg)] || LN_ZONE_START;
/** Le libellé d'un sous-onglet neuf (les autres : LN_REITER_LABEL d'hier). */
export const LN_NEU_LABEL = Object.freeze({ pruefen: "Zu prüfen", projekte: "Vorbereitete LN der Projekte", fehlend: "Fehlend", re: "RE setzen", entscheidungen: "Entscheidungen" });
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
 *  pruefen : la file dédoublonnée, TOUTES ses sources (sinon le compte de la vue) ; `pruefenMindestens` : une source manque ; fehlend : les Schichten finies sans LN (bilanz.fehlen ; sans lui, les Baustellenboxen) ;
 *  abrechnung : les Rechnungen à poser (rgBilanz : vorschlag + manuell) et les Tage ohne RE ; woche : Tage komplett. */
export function kopfZahlen({ bilanz = {}, boxBilanz = {}, rgBilanz = {}, pruefenAnzahl = null, pruefenVollstaendig = true, reOffen = null, tankOffen = 0, ausgabe = 0 } = {}) {
  const b = bilanz || {}; const bb = boxBilanz || {}; const rg = rgBilanz || {};
  return {
    ausgabe: zahl(ausgabe),   // 25.12.2026 : les Rückgaben de la semaine ouverte à examiner (le nombre de l'onglet « Ausgabe · Rückgabe » d'hier)
    pruefen: pruefenAnzahl != null ? zahl(pruefenAnzahl) : zahl(b.zuPruefen),
    pruefenMindestens: !pruefenVollstaendig,   // C-2 (a) : le Postfach n'est pas (encore) lu — « ≥ n », jamais un ✓ faux
    fehlend: b.fehlen != null ? zahl(b.fehlen) : zahl(bb.ohneLn), ...(b.fehlen != null ? { fehlen: zahl(b.fehlen), kommen: zahl(b.kommen), abgelehnt: zahl(b.abgelehnt) } : {}),   // S5 23.12 : les jours finis sans LN, le nombre du menu et de la Lage (lnZahlen1223.js) ; hier : les boxes, jours à venir compris
    abrechnung: zahl(rg.vorschlag) + zahl(rg.manuell) + (reOffen != null ? zahl(reOffen) : zahl(b.ohneRe)) + zahl(tankOffen),   // règle « erledigt » : seul le « à faire » — la liste RE setzen (LN là, RE pas), les Tankbelege sans Kasten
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

/** L'identité d'une pièce pour le dédoublonnage : ses fichiers ; SANS fichier (papier, retour signé sans fichier), son id
 *  (`id:<lnId | id | remiseId>`) — C-2 (c). */
export function belegIds(x) {
  const f = dateiIds(x);
  if (f.length) return f;
  if (!x || typeof x !== "object") return [];
  const rec = x.rec && typeof x.rec === "object" ? x.rec : null;
  const id = txt((rec && (rec.lnId || rec.id)) || x.lnId || x.remiseId || x.id);
  return id ? [`id:${id}`] : [];
}
/** L'identité d'un envoi de MA (par box) : le fichier de sa box (boxRec), sinon l'id de l'envoi. */
const anfrageIds = (a) => {
  const f = [...new Set([...dateiIds(a && a.box), ...dateiIds(a && a.box && a.box.boxRec)])];
  return f.length ? f : belegIds(a);
};

/**
 * La file : `liste` (mgmt.liste, les jours de la semaine), `maAnfragen` (ar.maAnfragen, par box, TOUTES semaines),
 * `dossiers` (la lecture du Postfach : l'Eingang et les retours signés ; seuls ceux que `offen(d)` retient comptent),
 * `woche` (la semaine ouverte, « 30.11-06.12 » : les envois de MA d'autres semaines sont comptés à part).
 * → { karten (eingereicht, une par jour), anfragen (envois de MA de la semaine), dossiers (Postfach), anzahl, doppelt,
 *     andereWochen }. UN DOCUMENT UNE FOIS : par fichier, sinon par id (belegIds). C-2 (d) : un envoi de MA qui porte le
 *     fichier de SA box n'est retiré que s'il porte la MÊME pièce qu'une carte — pas parce que sa box a un jour reçu ; un envoi
 *     SANS fichier de box est la pièce de ses jours (retiré si l'un d'eux est déjà une carte).
 * `doppelt` : combien de lignes la dédoublonnage a retirées (le banc le mesure).
 */
export function zuPruefenFile({ liste = [], maAnfragen = [], dossiers = [], offen = () => true, woche = "", inWoche = () => true } = {}) {
  // revue M3 C-3 ③ : un jour « akzeptiert » SANS rec accepté (lnRecAkzeptiert) n'est pas décidé — il reste ici (« Entscheidung fehlt »)
  const karten = (Array.isArray(liste) ? liste : []).filter((e) => e && (e.lnStatus === "eingereicht" || entscheidungFehlt(e)));
  const keys = new Set(); const kartenOhneDoppel = [];
  let doppelt = 0; let andereWochen = 0; let postfachAndereWochen = 0; const dossiersAndereWochen = [];
  const gesehen = new Set();
  for (const e of karten) {
    const k = txt(e.key);
    const ids = belegIds(e);
    if (k && keys.has(k)) { doppelt += 1; continue; }   // un jour une fois ; plusieurs jours couverts par la même pièce gardent chacun leur carte
    if (k) keys.add(k);
    ids.forEach((f) => gesehen.add(f));
    kartenOhneDoppel.push(e);
  }
  // 24.12.2026 : une pièce dont le jour est TRANCHÉ (accepté, carte entière comprise, ou refusé) ne revient pas par l'Eingang du
  //  Postfach : elle est dans « ✓ Erledigt ». Avant, chaque décision faisait remonter le compteur « Zu prüfen ».
  const entschiedenIds = new Set((Array.isArray(liste) ? liste : []).filter(istEntschieden).flatMap((e) => dateiIds(e)));
  const w = txt(woche);
  const anfragen = [];
  for (const a of Array.isArray(maAnfragen) ? maAnfragen : []) {
    if (!a) continue;
    const bk = txt(a.box && a.box.key);
    if (w && bk && !bk.startsWith(`${w}|`)) { andereWochen += 1; continue; }   // C-2 (b) : bornée à la semaine ouverte
    // sa pièce : le fichier de SA box (boxRec) — comparé par fichier (C-2 d : une autre pièce reste, même si un jour de la box
    // est reçu) ; SANS fichier de box, l'envoi EST la pièce de ses jours : déjà dans la file si l'un d'eux est une carte
    const eigene = [...new Set([...dateiIds(a.box), ...dateiIds(a.box && a.box.boxRec)])];
    const tage = a.box && Array.isArray(a.box.tage) ? a.box.tage.map((t) => txt(t && t.key)).filter(Boolean) : [];
    const ids = eigene.length ? eigene : belegIds(a);
    if (eigene.length ? eigene.some((f) => gesehen.has(f)) : tage.some((t) => keys.has(t))) { doppelt += 1; continue; }
    ids.forEach((f) => gesehen.add(f));
    anfragen.push(a);
  }
  const ds = [];
  for (const d of Array.isArray(dossiers) ? dossiers : []) {
    if (!d || !offen(d)) continue;
    if (!inWoche(d)) { postfachAndereWochen += 1; dossiersAndereWochen.push(d); continue; }   // revue C-3 ① : gardé à part — l'Eingang monté les retire aussi (ausDateien)   // revue M3 (03.12) ① : « Zu prüfen · Woche » — l'Eingang d'une autre semaine est compté à part
    const ids = belegIds(d);
    if (ids.some((f) => gesehen.has(f) || entschiedenIds.has(f))) { doppelt += 1; continue; }
    ids.forEach((f) => gesehen.add(f));
    ds.push(d);
  }
  // revue C-3 ④ : des listes au MÊME contenu gardent le MÊME tableau d'un calcul à l'autre (les useMemo de la vue tiennent)
  const v = _letzteFile;
  const out = { karten: stabil(v && v.karten, kartenOhneDoppel), anfragen: stabil(v && v.anfragen, anfragen), dossiers: stabil(v && v.dossiers, ds),
    dossiersAndereWochen: stabil(v && v.dossiersAndereWochen, dossiersAndereWochen),
    anzahl: kartenOhneDoppel.length + anfragen.length + ds.length, doppelt, andereWochen, postfachAndereWochen };
  _letzteFile = out;
  return out;
}
let _letzteFile = null;
/** Le tableau d'avant s'il a exactement les mêmes éléments (mêmes références, même ordre) ; sinon le nouveau. */
const stabil = (alt, neu) => (Array.isArray(alt) && alt.length === neu.length && alt.every((x, i) => x === neu[i]) ? alt : neu);
/** Revue C-3 ③ : « akzeptiert » sans rec accepté — la décision manque encore. 24.12.2026 (ordre du Chef) : sauf quand la
 *  carte entière a été acceptée (`durchBox`) — la décision est prise, aussi pour les jours à venir. */
export const entscheidungFehlt = (e) => !!e && e.lnStatus === "akzeptiert" && !e.durchBox && !lnRecAkzeptiert(e.rec);
/** Le jour est tranché : accepté (rec ou carte entière) ou refusé ; et le rec qui porte cette décision. */
export const istEntschieden = (e) => !!e && ((e.lnStatus === "akzeptiert" && !entscheidungFehlt(e)) || e.lnStatus === "abgelehnt");
export const entscheidungsRec = (e) => (e.lnStatus === "akzeptiert" && e.durchBox && !lnRecAkzeptiert(e.rec) ? e.durchBox : e.rec);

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
    ...(Array.isArray(f.karten) ? f.karten : []).flatMap(belegIds),
    ...(Array.isArray(f.anfragen) ? f.anfragen : []).flatMap(anfrageIds),
    ...(Array.isArray(zurueckDossiers) ? zurueckDossiers : []).flatMap(belegIds),
    ...(Array.isArray(f.dossiersAndereWochen) ? f.dossiersAndereWochen : []).flatMap(belegIds),   // revue C-3 ① : l'Eingang monté = la semaine seule
  ]);
}

/** L'Eingang du Postfach monté dans « Zu prüfen » : les dossiers dont un fichier est DÉJÀ dans la file (carte, envoi de MA)
 *  sont retirés de la lecture. Sans ensemble (ou vide) : la lecture telle quelle — le même objet, rien ne bouge à AUS. */
const _ohneCache = new WeakMap();   // revue M3 (03.12) ④ : même lecture + même ensemble → le MÊME objet (l'Eingang ne se re-rend pas)
export function ohneDateien(lesung, aus) {
  if (!aus || !aus.size || !lesung || !Array.isArray(lesung.dossiers)) return lesung;
  const vorher = _ohneCache.get(lesung);
  if (vorher && gleicheMenge(vorher.aus, aus)) return vorher.out;
  const out = { ...lesung, dossiers: lesung.dossiers.filter((d) => !belegIds(d).some((f) => aus.has(f))) };
  _ohneCache.set(lesung, { aus, out });
  return out;
}

/** Deux ensembles de mêmes éléments (revue ④ : un ensemble recalculé à l'identique n'est pas un changement). */
export function gleicheMenge(a, b) {
  if (a === b) return true;
  if (!a || !b || a.size !== b.size) return false;
  for (const x of a) if (!b.has(x)) return false;
  return true;
}

/** La semaine d'un dossier du Postfach (revue ①) : `kws` = ses clés de semaine (kwsVonDossier), `kw` = celle de la semaine
 *  ouverte. Un dossier SANS date (ni Leistungszeitraum ni réception) ne se range dans aucune semaine : il reste visible ici. */
export function dossierInWoche(kws, kw) {
  const liste = Array.isArray(kws) ? kws.filter(Boolean) : [];
  if (!kw || !liste.length) return true;
  return liste.includes(kw);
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

/** La première phrase d'une aide (jusqu’au premier « . », « ! » ou « ? » suivi d’un espace, sinon « — »), pour UNE ligne — la feuille la coupe à une ligne ;
 *  sans coupure : le texte entier. Le reste s'ouvre derrière « ⓘ » (LnSec). */
export function ersterSatz(text) {
  const t = txt(text);
  const m = t.match(/^(.+?[.!?])\s|^(.+?)\s—\s/);
  return m ? (m[1] || m[2]).trim() : t;
}

/** « von <wer> · <wann> » d'une décision (rec.pruefer / rec.pruefTs) ou d'une attribution (boxRec.akteur / boxRec.ts). */
export function erledigtWerWann(rec) {
  if (!rec || typeof rec !== "object") return "";
  const wer = String(rec.pruefer || rec.akteur || "").trim();
  const ts = String(rec.pruefTs || rec.ts || "").trim();
  const d = ts ? new Date(ts) : null;
  const wann = d && !isNaN(d) ? `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}. ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}` : "";
  return [wer, wann].filter(Boolean).join(" · ");
}

/** C-2 (M3, 03.12) — les Tankbelege de la zone Abrechnung, partagés selon la règle « erledigt » :
 *  · offen       : sans Baustellenkasten (à faire) ;
 *  · vorschlaege : rattachés par la MACHINE, pas encore freigegeben — une décision attend : à faire aussi ;
 *  · erledigt    : rattachés et freigegeben (ou posés à la main).
 *  `aFaire` = offen + vorschlaege : le chiffre du sous-onglet et la part Tankbelege du compteur « Abrechnung ». */
export function tankbelegeTeilen(tankbelege = []) {
  const liste = Array.isArray(tankbelege) ? tankbelege : [];
  const offen = liste.filter((b) => b && !b.zugeordnet);
  const vorschlaege = liste.filter((b) => b && b.zugeordnet && b.vorschlagOffen);
  const erledigt = liste.filter((b) => b && b.zugeordnet && !b.vorschlagOffen);
  return { offen, vorschlaege, erledigt, aFaire: offen.length + vorschlaege.length };
}
