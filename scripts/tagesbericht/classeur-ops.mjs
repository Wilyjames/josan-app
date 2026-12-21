#!/usr/bin/env node
// ============================================================
//  TAGESBERICHT · LOT 4 — LA REPRISE DU CLASSEUR, PRÉPARÉE HORS LIGNE (24.11.2026, SUIVI 1065n).
//
//  Lit un classeur .xlsx LOCAL (le Tagesbericht des bureaux, une feuille « <Prénom> MM-YY » par
//  personne et par mois) et un fichier de correspondance LOCAL, puis écrit DEUX JSON LOCAUX :
//    · tagesbericht-stamm-ops.json : { batches: [[op…]] } — les ops de tagesbericht_stamm_schreiben
//      (fonctions, tâches DATÉES par mois quand la liste change d'un mois à l'autre, affectations
//      haupt / vertretung), par paquets de 500 au plus, dans l'ordre où les jouer ;
//    · tagesbericht-tage.json : { personen: [{ blatt, profil_id, bloecke: [[tag…]] }] } — par personne,
//      le p_tage de tagesbericht_import (paquets de 400 jours au plus).
//
//  Usage :  node scripts/tagesbericht/classeur-ops.mjs <classeur.xlsx> <zuordnung.json> <ausgabe-ordner>
//  Les TROIS chemins doivent être HORS du dépôt (refus sinon) : aucune donnée réelle n'entre jamais
//  dans le dépôt. Aucun appel réseau : le script n'écrit que dans <ausgabe-ordner>. Les ops et les
//  jours se jouent ensuite à la main, par la Geschäftsführung (RPC, clé tagesbericht:modul « an »).
//
//  Le fichier de correspondance (local, jamais versionné) :
//    { "funktionen": [{ "id": "tank", "name": "Tank", "position": 1 }],
//      "personen": [{ "blatt": "<Prénom de la feuille>", "profil_id": "<uuid>", "funktion": "tank",
//                     "ab": "YYYY-MM-DD"?, "bis": "YYYY-MM-DD"?,            // date de passage éventuelle
//                     "vertretung": [{ "funktion": "ln", "ab": "YYYY-MM-DD", "bis": "YYYY-MM-DD"? }]? }] }
//
//  La feuille : en-têtes en ligne 16 (B DATUM, C TAG, D KW, E STATUS, F VON, G BIS, H STD., I THEMA,
//  J ERLEDIGT, K GEPLANTE TÄTIGKEITEN, L ZIELBEZUG & HINDERNISSE, M RÜCKMELDUNG GF) ; un jour commence
//  par une ligne qui porte la date en B, suivie de ses lignes de tâches (I « n) Titel ») ; les lignes
//  « KW nn · … » séparent les semaines. Statut par libellé allemand (konstanten.js), heures en fraction
//  de jour Excel. Un champ au-delà de 20000 caractères est signalé et le classeur refusé (jamais coupé). La colonne M (Rückmeldung GF) n'a pas de place au serveur : elle est COMPTÉE, jamais
//  reprise. Lecteur : la bibliothèque `xlsx` déjà au package.json.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as XLSX from "xlsx";
import { STATUS } from "../../src/modules/tagesbericht/konstanten.js";

const ICI = path.dirname(fileURLToPath(import.meta.url));
export const DEPOT = path.resolve(ICI, "..", "..");
export const KOPFZEILE = 16;   // 1-based, comme Excel
const SPALTE = { B: 1, C: 2, D: 3, E: 4, F: 5, G: 6, H: 7, I: 8, J: 9, K: 10, L: 11, M: 12 };
export const OPS_JE_PAKET = 500;
export const TAGE_JE_PAKET = 400;
export const AB_FRUEHESTENS = "2026-01-01";   // la borne du serveur (tagesbericht_tag_schreiben / _import)
/** La borne d'un champ de tagesbericht_import (20000, ordre du propriétaire 24.11 : saisie riche). Au-delà : le texte
 *  est SIGNALÉ et le classeur REFUSÉ (rien n'est écrit) — jamais coupé en silence. */
export const TEXT_MAX = 20000;
const DATEI_OPS = "tagesbericht-stamm-ops.json";
const DATEI_TAGE = "tagesbericht-tage.json";

// ---------------------------------------------------------------- petites aides pures
const norm = (s) => String(s == null ? "" : s).normalize("NFC").replace(/\s+/g, " ").trim();
const klein = (s) => norm(s).toLowerCase();
const zwei = (n) => String(n).padStart(2, "0");
const isoTag = (j, m, t) => `${j}-${zwei(m)}-${zwei(t)}`;
export function monatsErster(ym) { return `${ym}-01`; }
export function monatsLetzter(ym) {
  const [j, m] = ym.split("-").map(Number);
  return isoTag(j, m, new Date(Date.UTC(j, m, 0)).getUTCDate());
}
export function vormonat(ym) {
  const [j, m] = ym.split("-").map(Number);
  return m === 1 ? `${j - 1}-12` : `${j}-${zwei(m - 1)}`;
}
/** Un uuid STABLE (même entrée → même id) : rejouer le script redonne les mêmes ops (upsert). */
export function stabileId(...teile) {
  const h = crypto.createHash("sha1").update("tagesbericht|" + teile.join("|")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-${((parseInt(h.slice(16, 18), 16) & 0x3f) | 0x80).toString(16)}${h.slice(18, 20)}-${h.slice(20, 32)}`;
}
/** Le jour de Berlin d'aujourd'hui (la borne « höchstens heute » du serveur). */
export function heuteBerlin(jetzt = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(jetzt);
}

const STATUS_NACH_LABEL = new Map(STATUS.map((s) => [klein(s.label), s.key]));
for (const s of STATUS) STATUS_NACH_LABEL.set(s.key, s.key);
STATUS_NACH_LABEL.set("aussendienst", "aussendienst");
STATUS_NACH_LABEL.set("home office", "homeoffice");
/** Le libellé du classeur → la clé du serveur ; inconnu → undefined ; vide → null. */
export function statusKey(wert) {
  const k = klein(wert);
  if (!k) return null;
  return STATUS_NACH_LABEL.get(k);
}

/** Une date de cellule : numéro de série Excel (1900), objet Date, « TT.MM.JJJJ » ou « JJJJ-MM-TT ». */
export function datumAusZelle(v) {
  if (v == null || v === "") return null;
  if (typeof v === "number" && Number.isFinite(v) && v > 20000 && v < 80000) {
    const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 86400000);
    return isoTag(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
  }
  if (v instanceof Date && !Number.isNaN(v.getTime())) return isoTag(v.getFullYear(), v.getMonth() + 1, v.getDate());
  const s = norm(v);
  let m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{2}|\d{4})$/);
  if (m) { const j = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]); return gueltig(j, Number(m[2]), Number(m[1])); }
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return gueltig(Number(m[1]), Number(m[2]), Number(m[3]));
  return null;
}
function gueltig(j, m, t) {
  const d = new Date(Date.UTC(j, m - 1, t));
  return d.getUTCFullYear() === j && d.getUTCMonth() === m - 1 && d.getUTCDate() === t ? isoTag(j, m, t) : null;
}

/** Une heure de cellule : fraction de jour Excel (0.34375 → 08:15), « H:MM » ou « HH:MM ». */
export function zeitAusZelle(v) {
  if (v == null || v === "") return null;
  if (typeof v === "number" && Number.isFinite(v) && v >= 0) {
    const min = Math.round((v % 1) * 1440);
    if (min >= 1440) return null;
    return `${zwei(Math.floor(min / 60))}:${zwei(min % 60)}`;
  }
  const m = norm(v).match(/^(\d{1,2})[:.](\d{2})$/);
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return null;
  return `${zwei(m[1])}:${m[2]}`;
}

/** « 3) Titel » → { nr: 3, titel: "Titel" } ; autre chose → null. */
export function themaAusZelle(v) {
  const m = norm(v).match(/^(\d{1,3})\s*\)\s*(.+)$/);
  return m ? { nr: Number(m[1]), titel: norm(m[2]) } : null;
}

/** Le nom d'une feuille « <Prénom> MM-YY » → { name, ym } ; autre feuille → null (ignorée). */
export function blattName(name) {
  const m = norm(name).match(/^(.+?)\s+(\d{2})-(\d{2})$/);
  if (!m || Number(m[2]) < 1 || Number(m[2]) > 12) return null;
  return { name: m[1], ym: `20${m[3]}-${m[2]}` };
}

// ---------------------------------------------------------------- lecture du classeur
const zelle = (ws, r, c) => { const z = ws[XLSX.utils.encode_cell({ r, c })]; return z ? z.v : null; };
const text = (v) => { const s = String(v == null ? "" : v).replace(/\r\n?/g, "\n").trim(); return s || null; };

/**
 * Lit un classeur (Buffer) → { blaetter: [{ name, ym, tage:[{ datum, status, statusRoh, von, bis,
 * themen:[{ nr, titel, erledigt, geplant, zielbezug }] }], themen:[{nr,titel}] }], hinweise:[…] }.
 * Les hinweise ne portent JAMAIS un texte de la feuille : feuille, ligne, nature.
 */
export function classeurLesen(puffer) {
  const wb = XLSX.read(puffer, { type: "buffer", cellDates: false });
  const blaetter = [];
  const hinweise = [];
  for (const wsName of wb.SheetNames) {
    const bn = blattName(wsName);
    if (!bn) { hinweise.push({ blatt: wsName, art: "blatt_ignoriert" }); continue; }
    const ws = wb.Sheets[wsName];
    if (!ws["!ref"]) continue;
    const bereich = XLSX.utils.decode_range(ws["!ref"]);
    const kopf = KOPFZEILE - 1;
    if (klein(zelle(ws, kopf, SPALTE.B)) !== "datum" || !klein(zelle(ws, kopf, SPALTE.I)).startsWith("thema")) {
      throw new Error(`Feuille ${wsName} : en-têtes attendus en ligne ${KOPFZEILE} (B DATUM … I THEMA)`);
    }
    const tage = [];
    const themenListe = [];
    let tag = null;
    let rueckmeldungen = 0;
    for (let r = kopf + 1; r <= bereich.e.r; r += 1) {
      const b = zelle(ws, r, SPALTE.B);
      if (typeof b === "string" && /^\s*KW\s*\d+/i.test(b)) { tag = null; continue; }
      const datum = datumAusZelle(b);
      if (b != null && b !== "" && !datum) { hinweise.push({ blatt: wsName, zeile: r + 1, art: "datum_unlesbar" }); tag = null; continue; }
      if (datum) {
        const roh = zelle(ws, r, SPALTE.E);
        const status = statusKey(roh);
        if (status === undefined) hinweise.push({ blatt: wsName, zeile: r + 1, art: "status_unbekannt" });
        tag = { datum, status: status || null, von: zeitAusZelle(zelle(ws, r, SPALTE.F)), bis: zeitAusZelle(zelle(ws, r, SPALTE.G)), themen: [], zeile: r + 1 };
        if ((zelle(ws, r, SPALTE.F) != null && zelle(ws, r, SPALTE.F) !== "" && !tag.von) || (zelle(ws, r, SPALTE.G) != null && zelle(ws, r, SPALTE.G) !== "" && !tag.bis)) {
          hinweise.push({ blatt: wsName, zeile: r + 1, art: "zeit_unlesbar" });
        }
        tage.push(tag);
      }
      const th = themaAusZelle(zelle(ws, r, SPALTE.I));
      if (text(zelle(ws, r, SPALTE.M))) rueckmeldungen += 1;
      if (!th) continue;
      if (!themenListe.some((x) => x.titel === th.titel)) themenListe.push(th);
      if (!tag) { hinweise.push({ blatt: wsName, zeile: r + 1, art: "thema_ohne_tag" }); continue; }
      tag.themen.push({ ...th, erledigt: text(zelle(ws, r, SPALTE.J)), geplant: text(zelle(ws, r, SPALTE.K)), zielbezug: text(zelle(ws, r, SPALTE.L)) });
    }
    if (rueckmeldungen) hinweise.push({ blatt: wsName, art: "rueckmeldung_gf_nicht_uebernommen", anzahl: rueckmeldungen });
    blaetter.push({ name: bn.name, ym: bn.ym, wsName, tage, themen: themenListe });
  }
  return { blaetter, hinweise };
}

// ---------------------------------------------------------------- correspondance
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
export function zuordnungPruefen(z) {
  const f = [];
  if (!z || !Array.isArray(z.funktionen) || !Array.isArray(z.personen)) throw new Error("Correspondance : { funktionen: [], personen: [] } attendu");
  const ids = new Set();
  for (const fn of z.funktionen) {
    if (!fn || !/^[a-z0-9_]{2,40}$/.test(fn.id || "") || !norm(fn.name) || norm(fn.name).length > 80) f.push(`fonction invalide : ${JSON.stringify(fn && fn.id)}`);
    else ids.add(fn.id);
  }
  const namen = new Set();
  for (const p of z.personen) {
    const wer = p && p.blatt ? `personne n°${z.personen.indexOf(p) + 1}` : "personne sans « blatt »";
    if (!p || !norm(p.blatt)) { f.push(wer); continue; }
    if (namen.has(norm(p.blatt))) f.push(`${wer} : « blatt » en double`);
    namen.add(norm(p.blatt));
    if (!UUID.test(p.profil_id || "")) f.push(`${wer} : profil_id (uuid) manquant`);
    if (!ids.has(p.funktion)) f.push(`${wer} : fonction inconnue`);
    for (const k of ["ab", "bis"]) if (p[k] != null && !ISO.test(p[k])) f.push(`${wer} : ${k} en AAAA-MM-JJ`);
    if (p.ab && p.bis && p.bis < p.ab) f.push(`${wer} : bis avant ab`);
    for (const v of p.vertretung || []) {
      if (!ids.has(v && v.funktion) || !ISO.test((v && v.ab) || "") || (v.bis != null && !ISO.test(v.bis))) f.push(`${wer} : vertretung invalide`);
    }
  }
  if (f.length) throw new Error("Correspondance invalide :\n  " + f.join("\n  "));
  return z;
}

// ---------------------------------------------------------------- les tâches datées
/**
 * Par fonction, la liste des tâches de chaque mois (union des feuilles de ses personnes, dans l'ordre
 * des numéros). Une tâche qui disparaît de la liste d'un mois se clôt au dernier jour du mois d'avant ;
 * une tâche neuve s'ouvre au premier jour de son mois ; un mois sans feuille ne clôt rien.
 */
export function themenVersionen(blaetter, personNach) {
  const proFunktion = new Map();
  for (const bl of blaetter) {
    const p = personNach.get(bl.name);
    if (!p) continue;
    const mon = proFunktion.get(p.funktion) || new Map();
    const liste = mon.get(bl.ym) || [];
    for (const th of [...bl.themen].sort((a, b) => a.nr - b.nr)) if (!liste.some((x) => x.titel === th.titel)) liste.push(th);
    mon.set(bl.ym, liste);
    proFunktion.set(p.funktion, mon);
  }
  const versionen = [];
  for (const [funktion, mon] of [...proFunktion].sort((a, b) => a[0].localeCompare(b[0]))) {
    const offen = new Map();
    for (const ym of [...mon.keys()].sort()) {
      const liste = mon.get(ym);
      for (const [titel, v] of [...offen]) {
        if (!liste.some((x) => x.titel === titel)) { v.gueltig_bis = monatsLetzter(vormonat(ym)); versionen.push(v); offen.delete(titel); }
      }
      for (const th of liste) {
        if (offen.has(th.titel)) continue;
        const ab = monatsErster(ym);
        offen.set(th.titel, { id: stabileId("thema", funktion, th.titel, ab), funktion_id: funktion, titel: th.titel.slice(0, 120), position: Math.min(999, th.nr), gueltig_ab: ab, gueltig_bis: null });
      }
    }
    versionen.push(...offen.values());
  }
  return versionen.sort((a, b) => a.funktion_id.localeCompare(b.funktion_id) || a.gueltig_ab.localeCompare(b.gueltig_ab) || a.position - b.position);
}

const paketieren = (liste, n) => { const out = []; for (let i = 0; i < liste.length; i += n) out.push(liste.slice(i, i + n)); return out; };

/**
 * Le cœur pur : classeur lu + correspondance → { stammOps, personen, bericht }.
 * `heute` = la borne haute (jour de Berlin) ; un jour plus tard, ou avant 2026, n'est pas repris.
 */
export function opsBauen({ blaetter, hinweise = [] }, zuordnung, { heute = heuteBerlin() } = {}) {
  zuordnungPruefen(zuordnung);
  const personNach = new Map(zuordnung.personen.map((p) => [norm(p.blatt), p]));
  const unbekannt = [...new Set(blaetter.map((b) => b.name).filter((n) => !personNach.has(n)))];
  if (unbekannt.length) throw new Error(`Feuilles sans correspondance (${unbekannt.length}) : ajouter leur « blatt » au fichier de correspondance`);
  const fehler = [];
  const themen = themenVersionen(blaetter, personNach);
  const themaAm = (funktion, titel, datum) => themen.find((t) => t.funktion_id === funktion && t.titel === titel.slice(0, 120)
    && t.gueltig_ab <= datum && (t.gueltig_bis == null || t.gueltig_bis >= datum));

  const ops = [];
  for (const fn of zuordnung.funktionen) ops.push({ art: "funktion", id: fn.id, name: norm(fn.name), position: Number(fn.position) || 0 });
  for (const t of themen) ops.push({ art: "thema", id: t.id, funktion_id: t.funktion_id, titel: t.titel, position: t.position, gueltig_ab: t.gueltig_ab, gueltig_bis: t.gueltig_bis });
  const ersterMonat = new Map();
  for (const bl of blaetter) if (!ersterMonat.has(bl.name) || bl.ym < ersterMonat.get(bl.name)) ersterMonat.set(bl.name, bl.ym);
  for (const p of zuordnung.personen) {
    const ab = p.ab || (ersterMonat.has(norm(p.blatt)) ? monatsErster(ersterMonat.get(norm(p.blatt))) : null);
    if (!ab) continue;   // personne de la correspondance sans feuille : rien à affecter
    ops.push({ art: "zuordnung", id: stabileId("zuordnung", p.profil_id, p.funktion, "haupt", ab), profil_id: p.profil_id, funktion_id: p.funktion, rolle: "haupt", gueltig_ab: ab, gueltig_bis: p.bis || null });
    for (const v of p.vertretung || []) {
      ops.push({ art: "zuordnung", id: stabileId("zuordnung", p.profil_id, v.funktion, "vertretung", v.ab), profil_id: p.profil_id, funktion_id: v.funktion, rolle: "vertretung", gueltig_ab: v.ab, gueltig_bis: v.bis || null });
    }
  }

  const zaehler = { tage: 0, leer: 0, zukunft: 0, vor_2026: 0, eintraege: 0 };
  const personen = [];
  for (const p of zuordnung.personen) {
    const name = norm(p.blatt);
    const tage = new Map();
    for (const bl of blaetter.filter((b) => b.name === name).sort((a, b) => a.ym.localeCompare(b.ym))) {
      for (const t of bl.tage) {
        const wo = `${bl.wsName}, ligne ${t.zeile}`;
        if (tage.has(t.datum)) { fehler.push(`${wo} : date déjà vue pour cette personne`); continue; }
        const eintraege = [];
        for (const th of t.themen) {
          if (!th.erledigt && !th.geplant && !th.zielbezug) continue;
          for (const k of ["erledigt", "geplant", "zielbezug"]) if (th[k] && th[k].length > TEXT_MAX) fehler.push(`${wo} : tâche n°${th.nr}, ${k} au-delà de ${TEXT_MAX} caractères (${th[k].length}) — à raccourcir dans le classeur, rien n'est coupé`);
          const v = themaAm(p.funktion, th.titel, t.datum);
          if (!v) { fehler.push(`${wo} : tâche n°${th.nr} sans version à cette date`); continue; }
          if (eintraege.some((e) => e.thema_id === v.id)) { fehler.push(`${wo} : tâche n°${th.nr} deux fois le même jour`); continue; }
          eintraege.push({ thema_id: v.id, erledigt: th.erledigt, geplant: th.geplant, zielbezug: th.zielbezug });
        }
        let { von, bis } = t;
        if (!von !== !bis || (von && bis && bis <= von)) { hinweise.push({ blatt: bl.wsName, zeile: t.zeile, art: "zeit_verworfen" }); von = null; bis = null; }
        if (!t.status && !von && !eintraege.length) { zaehler.leer += 1; continue; }
        if (t.datum > heute) { zaehler.zukunft += 1; continue; }
        if (t.datum < AB_FRUEHESTENS) { zaehler.vor_2026 += 1; continue; }
        tage.set(t.datum, { datum: t.datum, status: t.status, von, bis, eintraege });
        zaehler.eintraege += eintraege.length;
      }
    }
    const liste = [...tage.values()].sort((a, b) => a.datum.localeCompare(b.datum));
    zaehler.tage += liste.length;
    if (liste.length) personen.push({ blatt: name, profil_id: p.profil_id, bloecke: paketieren(liste, TAGE_JE_PAKET) });
  }
  if (fehler.length) throw new Error(`Classeur : ${fehler.length} erreur(s), rien n'est écrit :\n  ` + fehler.join("\n  "));
  return {
    stammOps: paketieren(ops, OPS_JE_PAKET),
    personen,
    bericht: { blaetter: blaetter.length, funktionen: zuordnung.funktionen.length, themen: themen.length, ops: ops.length, ...zaehler, hinweise },
  };
}

// ---------------------------------------------------------------- la ligne de commande
export function ausserhalbDesDepots(p, rolle) {
  const abs = path.resolve(p);
  const rel = path.relative(DEPOT, abs);
  if (rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel))) {
    throw new Error(`${rolle} : le chemin doit être HORS du dépôt (aucune donnée réelle dans le dépôt)`);
  }
  return abs;
}

/** Exécute la reprise : lit les deux fichiers locaux, écrit les deux JSON dans `ausgabe`. */
export function ausfuehren({ classeur, zuordnung, ausgabe, heute } = {}) {
  if (!classeur || !zuordnung || !ausgabe) throw new Error("Usage : classeur-ops.mjs <classeur.xlsx> <zuordnung.json> <ausgabe-ordner>");
  const quelle = ausserhalbDesDepots(classeur, "Classeur");
  const karte = ausserhalbDesDepots(zuordnung, "Correspondance");
  const ziel = ausserhalbDesDepots(ausgabe, "Sortie");
  if (!/\.xlsx$/i.test(quelle)) throw new Error("Classeur : un fichier .xlsx attendu");
  const gelesen = classeurLesen(fs.readFileSync(quelle));
  const r = opsBauen(gelesen, JSON.parse(fs.readFileSync(karte, "utf8")), heute ? { heute } : {});
  fs.mkdirSync(ziel, { recursive: true });
  const dateiOps = path.join(ziel, DATEI_OPS);
  const dateiTage = path.join(ziel, DATEI_TAGE);
  fs.writeFileSync(dateiOps, JSON.stringify({ rpc: "tagesbericht_stamm_schreiben", batches: r.stammOps }, null, 1) + "\n");
  fs.writeFileSync(dateiTage, JSON.stringify({ rpc: "tagesbericht_import", personen: r.personen }, null, 1) + "\n");
  return { ...r, dateiOps, dateiTage };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const [classeur, zuordnung, ausgabe] = process.argv.slice(2);
    const r = ausfuehren({ classeur, zuordnung, ausgabe });
    const { hinweise, ...zahlen } = r.bericht;
    console.log("Tagesbericht · reprise préparée (rien n'est envoyé) :", JSON.stringify(zahlen));
    if (hinweise.length) console.log(`  ${hinweise.length} remarque(s) :`, JSON.stringify(hinweise));
    console.log("  →", r.dateiOps, "\n  →", r.dateiTage);
  } catch (e) {
    console.error(String(e && e.message ? e.message : e));
    process.exit(1);
  }
}
