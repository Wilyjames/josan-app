// ============================================================
//  V2 · ANSCHLUSS · kreislauf.js (plan 1217, compte 3, fenêtre K-R4, 19.12.2026) — LE CYCLE COMPLET D'UN SIGNAL V2.
//  LISTE-RESTE-V2-1218 §E R4 ; concept V2 §12.3 règle 3 (lu, pris en charge, exécuté, vérifié : quatre états distincts),
//  §12.3 règle 1 (le lien vers le dossier), §12.2 (pas de doublon V1/V2).
//  Déjà là, NON refait : concept:v2_signal_zustaende_1218 (les quatre marques, table v2_signal_marken, le lien « Dossier im
//  Wochenplan V2 », le rattachement V1 par identifiant) et concept:v2_signal_zyklus_1219 (« ausgeführt » / « Ergebnis
//  geprüft » déduits de la trace d'exécution).
//  Ici, sous la clé concept:v2_signal_kreislauf_1219 (AUS = personne n'appelle ce fichier, app identique à l'octet) :
//   · pour CHAQUE état : AVEC QUI et QUAND — « wer » = vrai nom pour un profil du bureau (15 profils BUERO), « Du » pour
//     soi-même (Mitarbeiter), sinon « eine Person » ; jamais un identifiant ; « wann » = TT.MM.JJJJ hh:mm (heure de Berlin) ;
//   · un état « gelesen » absent se dit « nicht gelesen » (jamais « neu », jamais 0) ; les autres « offen » ;
//   · un même fait ne s'affiche qu'UNE fois : une ligne par dossier et par profil dans « Meine Signale » (l'escalade adressée
//     au même profil rejoint la ligne du dossier) ; une cloche V1 rattachée PAR IDENTIFIANT et lue compte comme « gelesen »
//     du signal V2 (« in der Glocke ») — la cloche reste dans la Glocke, le signal V2 ne la redit pas comme un fait neuf.
//  « Qui » vient de la base (migration 20261219681900 : `<état>_von` = compte, `<état>_ma` = sa fiche Mitarbeiter), posé
//  par le déclencheur au premier passage de l'état ; tant que la migration n'est pas posée, la colonne manque : « wer »
//  se dit « nicht gelesen » (rien d'inventé).
//  PUR : aucune horloge, aucun réseau, aucune paie ; la table des noms (namenSicht.js `namenTafel`) est passée par l'appelant.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { berlinTeile } from "../kern/zeit.js";
import { MARKEN, ZUSTAND_WORT } from "./marken.js";
import { BUERO, EINE_PERSON } from "./namenSicht.js";

export const V2_SIGNAL_KREISLAUF = "concept:v2_signal_kreislauf_1219";
/** La clé (lue au moment de l'appel). AUS ou illisible : false. */
export const v2SignalKreislaufAn = (an = schalterAn) => { try { return an(V2_SIGNAL_KREISLAUF) === true; } catch { return false; } };

/** Les colonnes « qui » par état (migration 20261219681900), dans l'ordre de MARKEN. */
export const WER_SPALTEN = Object.freeze(MARKEN.map((m) => Object.freeze({ art: m.art, von: m.spalte.replace(/_am$/, "_von"), ma: m.spalte.replace(/_am$/, "_ma") })));
/** Les colonnes lues sous la clé (celles de R4 + les huit « qui »). */
export const KREISLAUF_SPALTEN = ["dossier_id", "profil", ...MARKEN.map((m) => m.spalte), "version", ...WER_SPALTEN.flatMap((w) => [w.von, w.ma])].join(",");

const txt = (v) => (v == null ? "" : String(v)).trim();
export const NICHT_GELESEN = "nicht gelesen";
export const OFFEN = "offen";
export const IN_DER_GLOCKE = "in der Glocke";

/** Un instant ISO → « TT.MM.JJJJ hh:mm » (heure de Berlin). Illisible : "". */
export function zeitpunktText(iso) {
  const ms = Date.parse(txt(iso));
  if (!Number.isFinite(ms)) return "";
  const t = berlinTeile(Math.floor(ms / 60000));
  return `${t.tag.slice(8, 10)}.${t.tag.slice(5, 7)}.${t.tag.slice(0, 4)} ${t.uhr}`;
}

/**
 * Les lignes de la table → { "dossierId|profil": { [art]: { am, von, ma, spalteDa } | null } }.
 * `spalteDa` : la colonne « qui » existe dans la ligne (migration posée) ; sinon « wer » reste « nicht gelesen ».
 */
export function kreislaufAusZeilen(zeilen = []) {
  const out = {};
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    const d = txt(z && z.dossier_id), p = txt(z && z.profil);
    if (!d || !p) continue;
    const e = {};
    MARKEN.forEach((m, i) => {
      const w = WER_SPALTEN[i];
      e[m.art] = z[m.spalte] ? Object.freeze({ am: txt(z[m.spalte]), von: txt(z[w.von]) || null, ma: txt(z[w.ma]) || null, spalteDa: Object.prototype.hasOwnProperty.call(z, w.von) }) : null;
    });
    out[`${d}|${p}`] = Object.freeze(e);
  }
  return Object.freeze(out);
}

/**
 * « wer » d'un état posé, pour le profil qui regarde.
 *  · bureau (BUERO) : le vrai nom — fiche Mitarbeiter du compte (table des noms), sinon le nom du COMPTE tel que Team le montre
 *    (`konten` = { idCompte: nom }, RPC team_namen_lesen('dispo_gruppe'), déjà lue par dispoteam/komm/teamNamen.js, hors paie ;
 *    une adresse n'est jamais un nom) ; inconnu → soi-même « Du », sinon « eine Person » ;
 *  · Mitarbeiter (et tout autre profil) : « Du » pour soi-même, sinon « eine Person » ;
 *  · colonne absente (migration non posée) : « nicht gelesen ».
 */
export function werText(eintrag, { profil, selbstUid = null, tafel = null, konten = null } = {}) {
  if (!eintrag) return "";
  if (eintrag.glocke) return IN_DER_GLOCKE;
  if (!eintrag.spalteDa) return NICHT_GELESEN;
  const ich = !!(txt(selbstUid) && eintrag.von && eintrag.von === txt(selbstUid));
  if (BUERO.includes(txt(profil))) {
    const wer = eintrag.ma && tafel && tafel.personen && typeof tafel.personen.get === "function" ? tafel.personen.get(eintrag.ma) : null;
    if (wer && txt(wer.name)) return txt(wer.name);
    const konto = eintrag.von && konten && typeof konten === "object" ? txt(konten[eintrag.von]) : "";   // compte bureau sans fiche : le nom du compte (Team)
    if (konto && !konto.includes("@")) return konto;
    return ich ? "Du" : EINE_PERSON;
  }
  return ich ? "Du" : EINE_PERSON;
}

/**
 * La cloche V1 rattachée (par identifiant, signale.js `glockeZuordnen`) et LUE compte comme « gelesen » (12.2 : un fait, une
 * lecture). Une cloche marquée lue par le jour de référence (`vorStichtag`) ne compte pas. → { am, glocke: true } | null
 */
export function glockeGelesen(ids = [], glocke = null) {
  if (!Array.isArray(glocke) || !Array.isArray(ids) || !ids.length) return null;
  const am = glocke.filter((n) => n && ids.includes(txt(n.id)) && n.gelesen_am && !n.vorStichtag).map((n) => txt(n.gelesen_am)).filter((x) => Number.isFinite(Date.parse(x))).sort()[0];
  return am ? Object.freeze({ am, glocke: true, spalteDa: true }) : null;
}

/**
 * Les quatre pas du cycle d'un signal : [{ art, wort, gesetzt, wer, wann, text }].
 * @param detail   kreislaufAusZeilen(…)[dossier|profil] (ou undefined : rien posé)
 * @param marken   la forme booléenne (marken.js ; marques déduites par zyklus.js comprises) — un état vrai ici sans détail
 *                 est posé mais sans « qui/quand » lisible : « nicht gelesen »
 * @param o        { profil, selbstUid, tafel, glockeIds, glocke }
 */
export function kreislaufSchritte(detail, marken = {}, o = {}) {
  const d = detail || {};
  return MARKEN.map((m) => {
    let e = d[m.art] || null;
    if (!e && m.art === "gelesen") e = glockeGelesen(o.glockeIds, o.glocke);
    const gesetzt = !!(e || (marken && marken[m.art]));
    if (!gesetzt) return Object.freeze({ art: m.art, wort: m.wort, gesetzt, wer: "", wann: "", text: m.art === "gelesen" ? NICHT_GELESEN : `${m.wort}: ${OFFEN}` });
    const wer = e ? werText(e, o) : NICHT_GELESEN;
    const wann = e ? zeitpunktText(e.am) || NICHT_GELESEN : NICHT_GELESEN;
    return Object.freeze({ art: m.art, wort: m.wort, gesetzt, wer, wann, text: `${m.wort}: ${wer}, ${wann}` });
  });
}

/** Une ligne de texte : « nicht gelesen · Übernommen: offen · … » ou « Gelesen: Anna Muster, 19.12.2026 08:15 · … ». */
export const kreislaufText = (detail, marken, o) => kreislaufSchritte(detail, marken, o).map((s) => s.text).join(" · ");

/**
 * « Meine Signale » sous la clé : chaque ligne V2 d'un dossier reçoit son cycle (qui/quand) ; un même fait ne s'affiche
 * qu'une fois — une ligne par dossier ; l'escalade adressée au même profil rejoint la ligne du dossier.
 * Les lignes sans dossier (V1, ou V2 sans R4) passent telles quelles.
 * @param zeilen  sortie de signale.js `meineV2Signale` (avec zustaende : dossierId, glocke)
 * @param o       { profil, details, marken, selbstUid, tafel, glocke }
 */
export function kreislaufZeilen(zeilen = [], o = {}) {
  const out = [];
  const jeDossier = new Map();
  const liste = Array.isArray(zeilen) ? zeilen : [];
  for (const z of liste) {
    if (!z || !z.v2 || !z.dossierId) { out.push(z); continue; }
    if (jeDossier.has(z.dossierId)) continue;   // même fait : une seule ligne
    const schluessel = `${z.dossierId}|${txt(o.profil)}`;
    const text = kreislaufText((o.details || {})[schluessel], (o.marken || {})[schluessel], { ...o, glockeIds: z.glocke || [] });
    const alt = ` · ${ZUSTAND_WORT[z.zustand] || z.zustand} · Dossier im Wochenplan V2`;   // le mot d'état de R4 (« neu »…) → le cycle complet
    const funktion = txt(z.funktion).includes(alt) ? z.funktion.replace(alt, ` · ${text} · Dossier im Wochenplan V2`) : `${z.funktion} · ${text}`;
    const neu = { ...z, funktion, kreislauf: true };
    jeDossier.set(z.dossierId, neu);
    out.push(neu);
  }
  // l'escalade du même signal, adressée au même profil que la ligne du dossier : rejoint cette ligne (un fait, une ligne)
  const final = [];
  for (const z of out) {
    const m = z && z.v2 && typeof z.typ === "string" ? /^v2:(.+):eskalation$/.exec(z.typ) : null;
    if (m) {
      const haupt = out.find((x) => x && x.kreislauf && x.typ === `v2:${m[1]}`);
      if (haupt) { haupt.funktion += " · Eskalation an dich"; continue; }
    }
    final.push(z);
  }
  return final;
}

// ------------------------------------------------------------
//  L'état « qui/quand » en mémoire (rempli par marken.js `markenLaden` sous la clé) et l'identité du compte (« Du »).
// ------------------------------------------------------------
let DETAILS = Object.freeze({});
let SELBST = null;
let KONTEN = null;
/** Les noms des comptes du bureau (RPC team_namen_lesen 'dispo_gruppe' → mitglieder) ; null = non lus. */
export const kreislaufKonten = () => KONTEN;
export function kreislaufKontenSetzen(m) { KONTEN = m && typeof m === "object" ? Object.freeze({ ...m }) : null; }
export const kreislaufStand = () => DETAILS;
export const kreislaufSelbst = () => SELBST;
export function kreislaufSelbstSetzen(uid) { SELBST = txt(uid) || null; }
/** Les lignes lues pour UN profil remplacent celles de ce profil. */
export function kreislaufMerken(profil, zeilen) {
  const p = txt(profil);
  if (!p || !Array.isArray(zeilen)) return;
  DETAILS = Object.freeze({ ...Object.fromEntries(Object.entries(DETAILS).filter(([k]) => !k.endsWith(`|${p}`))), ...kreislaufAusZeilen(zeilen) });
}
/** Bancs seulement. */
export function _kreislaufLeeren() { DETAILS = Object.freeze({}); SELBST = null; KONTEN = null; }
