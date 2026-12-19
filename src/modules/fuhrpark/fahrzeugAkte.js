// ============================================================
//  HF-FUHRPARK-ÜBERGABE (18.11.2026) — L'AKTE DU VÉHICULE : QUI L'AVAIT, DE
//  QUAND À QUAND, ET CE QUE LE PLAN EN DISAIT.
//
//  Ordre du propriétaire (18.11) : « Le Übergabeprotokoll n'est pas suivable.
//  On ne peut pas nachvollziehen qui a réellement la voiture. En cas d'audit,
//  on doit savoir qui avait la voiture, à quel moment, quand il l'a remise. »
//
//  CE FICHIER EST PUR (aucun React, aucun stockage, aucune requête). Il lit ce
//  que `useFuhrpark()` porte déjà (protokolle, dokumente, ereignisse,
//  zuordnungen) et ce que « Fahrten je Fahrzeug » calcule déjà (Wochenplan
//  « Auto » + Kraftstoff-Anfragen genehmigt). Aucune lecture nouvelle, donc
//  aucun droit nouveau : qui ne lit pas state:fuhrpark ne lit rien ici.
//  Un protocole signé n'est JAMAIS réécrit : on ne fait que le relire.
//
//  CLÉ NEUVE, ÉTEINTE : `fuhrpark:fahrzeug_akte` (read_from = "an").
//   AUS (absente, autre valeur, carte illisible) : l'écran et la cloche sont
//     ceux d'avant, au mot près.
//   AN : carte Übergabe enrichie (dernier mouvement, Verlauf, écart),
//     Akte du véhicule, Fahrtenbuch de la flotte, PDF du protocole, cloche MA
//     détaillée (Übernahme, Rückgabe, Papier-Protokoll).
//  Fiche : docs/schalter/fuhrpark-fahrzeug-akte.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { berlinTag, berlinDatum } from "../../lib/dates.js";
import { stdEinheit } from "../../lib/hotfixEcranRegeln1219.js"; /* I162 (hotfix:ecran_std_1219, AUS = octet) */ import { protokollWann } from "./protokollZeit.js";

export const FAHRZEUG_AKTE_SCHALTER = "fuhrpark:fahrzeug_akte";

let forciert = null;
/** Vrai seulement si la carte porte la clef (ou si un banc l'a forcée). */
export function fahrzeugAkteAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(FAHRZEUG_AKTE_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clef, `null` rend la main à la carte. */
export function fahrzeugAkteSetzen(an) { forciert = an == null ? null : !!an; }

const s = (x) => String(x == null ? "" : x).trim();
const wer = (p) => (p && p.maId ? "id:" + p.maId : "n:" + s(p && p.maName).toLowerCase());
const iso = (t) => (t == null ? null : new Date(t).toISOString());

/** Les mouvements (protocoles signés) d'un véhicule — ou de tous —, triés par
 *  heure réelle (déclarée, sinon saisie), révoqués COMPRIS mais marqués : un
 *  audit les montre, la détention ne les compte pas. */
export function bewegungen(protokolle, fahrzeugId = null) {
  return (protokolle || [])
    .filter((p) => p && (!fahrzeugId || p.fahrzeugId === fahrzeugId) && protokollWann(p) != null)
    .map((p) => ({ ...p, wann: iso(protokollWann(p)) }))
    .sort((a, b) => Date.parse(a.wann) - Date.parse(b.wann) || s(a.ts).localeCompare(s(b.ts)));
}

/** Le dernier mouvement valable (non révoqué) d'un véhicule, ou null. */
export function letzteBewegung(protokolle, fahrzeugId) {
  const l = bewegungen(protokolle, fahrzeugId).filter((p) => !p.widerrufen);
  return l.length ? l[l.length - 1] : null;
}

/** Les PÉRIODES DE DÉTENTION, construites sur les protocoles valables :
 *  une Übernahme ouvre ; la Rückgabe du même homme ferme (« rueckgabe ») ;
 *  l'Übernahme d'un AUTRE ferme aussi (« weitergabe », de main en main) ;
 *  rien après : la période court encore (`bis` null).
 *  Une Rückgabe sans Übernahme ouverte devient une ligne « ohne Übernahme ».
 *  @returns [{ fahrzeugId, kennzeichen, maId, maName, von, bis, dauerMs,
 *             kmVon, kmBis, tankVon, tankBis, ende, vonId, bisId, hinweis }] */
export function haltePerioden(protokolle, fahrzeugId = null, jetzt = Date.now()) {
  const proFz = new Map();
  for (const p of bewegungen(protokolle, fahrzeugId)) {
    if (p.widerrufen) continue;
    if (!proFz.has(p.fahrzeugId)) proFz.set(p.fahrzeugId, []);
    proFz.get(p.fahrzeugId).push(p);
  }
  const out = [];
  for (const liste of proFz.values()) {
    let offen = null;
    const schliessen = (p, ende) => {
      const bis = p ? p.wann : null;
      out.push({ fahrzeugId: offen.fahrzeugId, kennzeichen: offen.kennzeichen || null,
        maId: offen.maId || null, maName: s(offen.maName) || null,
        von: offen.wann, bis, dauerMs: Math.max(0, (bis ? Date.parse(bis) : jetzt) - Date.parse(offen.wann)),
        kmVon: Number.isFinite(+offen.km) ? +offen.km : null, kmBis: p && Number.isFinite(+p.km) ? +p.km : null,
        tankVon: offen.tank || null, tankBis: (p && p.tank) || null,
        ende, vonId: offen.id, bisId: p ? p.id : null, hinweis: null });
      offen = null;
    };
    for (const p of liste) {
      if (p.art === "uebernahme") {
        if (offen && wer(offen) === wer(p)) continue;          // la même main reprend : la période continue
        if (offen) schliessen(p, "weitergabe");
        offen = p;
      } else if (p.art === "rueckgabe") {
        if (offen) { schliessen(p, wer(offen) === wer(p) ? "rueckgabe" : "rueckgabe_durch_anderen"); continue; }
        out.push({ fahrzeugId: p.fahrzeugId, kennzeichen: p.kennzeichen || null, maId: p.maId || null,
          maName: s(p.maName) || null, von: null, bis: p.wann, dauerMs: null, kmVon: null,
          kmBis: Number.isFinite(+p.km) ? +p.km : null, tankVon: null, tankBis: p.tank || null,
          ende: "rueckgabe", vonId: null, bisId: p.id, hinweis: "ohne_uebernahme" });
      }
    }
    if (offen) schliessen(null, null);
  }
  return out.sort((a, b) => s(b.von || b.bis).localeCompare(s(a.von || a.bis)));
}

/** Le Fahrtenbuch de la flotte, filtré : véhicule, personne (id ou morceau de
 *  nom), période [von, bis] en jours ISO (une détention qui CHEVAUCHE la
 *  période est gardée). */
export function fahrtenbuch(protokolle, { fahrzeugId = null, person = "", von = null, bis = null } = {}, jetzt = Date.now()) {
  const q = s(person).toLowerCase();
  const vonT = von ? Date.parse(von + "T00:00:00") : null;
  const bisT = bis ? Date.parse(bis + "T23:59:59") : null;
  return haltePerioden(protokolle, fahrzeugId, jetzt).filter((h) => {
    if (q && !(s(h.maId).toLowerCase() === q || s(h.maName).toLowerCase().includes(q))) return false;
    const a = h.von ? Date.parse(h.von) : -Infinity, b = h.bis ? Date.parse(h.bis) : jetzt;
    if (vonT != null && b < vonT) return false;
    if (bisT != null && a > bisT) return false;
    return true;
  });
}

/** Le détenteur selon les protocoles : { maId, maName } après une Übernahme,
 *  `null` après une Rückgabe, `undefined` s'il n'y a aucun protocole. */
export function halterLautProtokoll(protokolle, fahrzeugId) {
  const p = letzteBewegung(protokolle, fahrzeugId);
  if (!p) return undefined;
  return p.art === "uebernahme" ? { maId: p.maId || null, maName: s(p.maName) || null } : null;
}

/** L'ÉCART entre la colonne du dossier (`fahrzeug.mitarbeiterId`, posée par la
 *  Zuordnung) et le dernier protocole. On le SIGNALE, on ne le corrige pas.
 *  @returns null (cohérent) ou { art, text } — art : "ohne_protokoll"
 *  (attribué, jamais remis par protocole), "frei_laut_protokoll" (rendu au
 *  protocole, encore attribué au dossier), "nicht_zugeordnet" (pris au
 *  protocole, libre au dossier), "anderer" (deux personnes différentes). */
export function halterAbweichung(fahrzeug, protokolle, maName = (id) => id) {
  if (!fahrzeug) return null;
  const dossier = fahrzeug.mitarbeiterId || null;
  const prot = halterLautProtokoll(protokolle, fahrzeug.id);
  if (prot === undefined) return dossier ? { art: "ohne_protokoll", text: `Zugeordnet an ${maName(dossier) || "—"}, aber kein Übergabe-Protokoll` } : null;
  if (prot === null) return dossier ? { art: "frei_laut_protokoll", text: `Laut Protokoll zurückgegeben, im Fuhrpark noch ${maName(dossier) || "—"} zugeordnet` } : null;
  if (!dossier) return { art: "nicht_zugeordnet", text: `Laut Protokoll bei ${prot.maName || "—"}, im Fuhrpark frei` };
  if (prot.maId && prot.maId !== dossier) return { art: "anderer", text: `Laut Protokoll bei ${prot.maName || "—"}, im Fuhrpark ${maName(dossier) || "—"} zugeordnet` };
  return null;
}

/** Le mot et l'icône d'un mouvement. */
export const artWort = (p) => (p && p.art === "uebernahme" ? "Übernahme" : "Rückgabe");
export const artIkon = (p) => (p && p.art === "uebernahme" ? "➡" : "↩");

/** La durée, lisible : « 3 T 4 h », « 5 h 12 min », « 12 min ». */
export function dauerText(ms) {
  if (ms == null || !Number.isFinite(ms)) return "—";
  const min = Math.floor(ms / 60000), h = Math.floor(min / 60), t = Math.floor(h / 24);
  if (t > 0) return `${t} T ${h % 24} ${stdEinheit()}`;
  if (h > 0) return `${h} ${stdEinheit()} ${min % 60} min`;
  return `${min} min`;
}

/** L'heure de Berlin, courte : « 18.11.2026, 09:30 » ; un jour seul : « 18.11.2026 ». */
export function zeitText(isoWert) {
  const nurTag = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s(isoWert));   // un jour sans heure (Ereignis, Zuordnung) reste un jour
  if (nurTag) return `${nurTag[3]}.${nurTag[2]}.${nurTag[1]}`;
  const t = Date.parse(s(isoWert));
  if (!Number.isFinite(t)) return "—";
  return new Date(t).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

/** Le nom de fichier d'un protocole, rangeable : « B-AB-123_2026-11-18_Uebergabe.pdf ». */
export function protokollDateiname(p, endung = "pdf") {
  const kz = s(p && p.kennzeichen).toUpperCase().replace(/[^A-Z0-9ÄÖÜ]+/g, "-").replace(/^-+|-+$/g, "") || "Fahrzeug";
  const tag = berlinTag(p && (p.zeitpunkt || p.ts || p.createdAt)) || "ohne-Datum";
  const art = p && p.art === "rueckgabe" ? "Rueckgabe" : p && p.art === "uebernahme" ? "Uebergabe" : "Papier-Protokoll";
  return `${kz}_${tag}_${art}.${s(endung).replace(/^\./, "") || "pdf"}`;
}

/** Les Papier-Protokolle d'un véhicule (pièces du Fahrzeugpostfach). */
export function papierProtokolle(dokumente, fahrzeugId = null) {
  return (dokumente || []).filter((d) => d && d.art === "uebergabeprotokoll" && !d.deletedAt && (!fahrzeugId || d.fahrzeugId === fahrzeugId));
}

export const CHRONIK_TYPEN = Object.freeze([
  ["protokoll", "Übergabe / Rückgabe"], ["papier", "Papier-Protokoll"], ["ereignis", "Ereignisse & Pannen"],
  ["zuordnung", "Zuordnung"], ["plan", "Wochenplan"], ["tank", "Tank"],
]);

/** UNE chronologie du véhicule, la plus récente d'abord, filtrable par `typ`.
 *  `fahrten` : la ligne du véhicule rendue par `fahrtenJeFahrzeug` (plan +
 *  Kraftstoff), facultative. */
export function akteChronik({ fahrzeugId, protokolle = [], dokumente = [], ereignisse = [], zuordnungen = [], fahrten = [] } = {}) {
  const out = [];
  for (const p of bewegungen(protokolle, fahrzeugId))
    out.push({ typ: "protokoll", wann: p.wann, id: "p:" + p.id, ref: p,
      titel: (p.art === "uebernahme" ? "Übernahme" : "Rückgabe") + (p.widerrufen ? " (widerrufen)" : ""),
      text: [p.maName, Number.isFinite(+p.km) ? `${p.km} km` : null, p.tank ? `Tank ${p.tank}` : null, p.selbstAbholung ? "per QR" : null].filter(Boolean).join(" · ") });
  for (const d of papierProtokolle(dokumente, fahrzeugId))
    out.push({ typ: "papier", wann: d.createdAt || d.ts || null, id: "d:" + d.id, ref: d,
      titel: "Papier-Protokoll", text: [d.titel || d.dateiName, d.maName].filter(Boolean).join(" · ") });
  for (const e of ereignisse || []) {
    if (!e || e.fahrzeugId !== fahrzeugId || e.deletedAt) continue;
    out.push({ typ: "ereignis", wann: e.datum || e.createdAt || null, id: "e:" + e.id, ref: e,
      titel: e.typ ? e.typ.charAt(0).toUpperCase() + e.typ.slice(1) : "Ereignis",
      text: [e.beschreibung || e.text || e.titel, e.status ? `Status ${e.status}` : null].filter(Boolean).join(" · ") });
  }
  for (const z of zuordnungen || []) {
    if (!z || z.fahrzeugId !== fahrzeugId) continue;
    out.push({ typ: "zuordnung", wann: z.von || null, id: "z:" + (z.id || z.von), ref: z,
      titel: "Zuordnung", text: [z.mitarbeiterName || z.maName || null, `${berlinDatum(z.von)} → ${z.bis ? berlinDatum(z.bis) : "offen"}`].filter(Boolean).join(" · ") });
  }
  for (const f of fahrten || []) {
    if (!f) continue;
    const plan = f.quelle === "plan";
    out.push({ typ: plan ? "plan" : "tank", wann: f.datumIso || null, id: (plan ? "w:" : "k:") + f.id, ref: f,
      titel: plan ? "Wochenplan (mit Auto)" : "Kraftstoff-Anfrage",
      text: [f.name, f.zweck || f.nach, f.km ? `${f.km} km` : null].filter(Boolean).join(" · ") });
  }
  return out.filter((x) => x.wann).sort((a, b) => s(b.wann).localeCompare(s(a.wann)));
}

/** PLAN (et TANK) CONTRE RÉALITÉ : pour chaque jour où le Wochenplan fait
 *  rouler ce véhicule (fahrten « plan », MA nommé) et pour chaque
 *  Kraftstoff-Anfrage genehmigt sur ce véhicule (fahrten « anfrage »), qui le
 *  tenait d'après les protocoles. Rend les ÉCARTS seulement :
 *   · « anderer »        : planifié / tanké par X, tenu par Y ;
 *   · « ohne_uebergabe » : personne ne le tenait au protocole.
 *  Un jour sans heure se juge sur toute la journée ; une Anfrage datée à
 *  l'heure, à cet instant. `quelle` : "plan" | "anfrage". */
export function planGegenIst({ fahrzeugId, fahrten = [], protokolle = [] } = {}, jetzt = Date.now()) {
  const halte = haltePerioden(protokolle, fahrzeugId, jetzt).filter((h) => h.von);
  const out = [];
  for (const f of fahrten || []) {
    if (!f || (f.quelle !== "plan" && f.quelle !== "anfrage") || !f.datumIso || !s(f.name)) continue;
    const nurTag = /^\d{4}-\d{2}-\d{2}$/.test(s(f.datumIso));
    const tag = berlinTag(f.datumIso) || s(f.datumIso).slice(0, 10);
    const a = nurTag ? Date.parse(tag + "T00:00:00") : Date.parse(f.datumIso), b = nurTag ? Date.parse(tag + "T23:59:59") : a;
    const am = halte.filter((h) => Date.parse(h.von) <= b && (h.bis ? Date.parse(h.bis) : jetzt) >= a);
    const geplant = s(f.name).toLowerCase();
    if (am.some((h) => s(h.maName).toLowerCase() === geplant)) continue;
    out.push({ tag, quelle: f.quelle, geplant: f.name || null, gehalten: am.map((h) => h.maName).filter(Boolean),
      art: am.length ? "anderer" : "ohne_uebergabe", baustelle: f.zweck || f.nach || null });
  }
  return out.sort((x, y) => y.tag.localeCompare(x.tag));
}

/** LES CLOCHES DU MITARBEITER pour un protocole signé (sous AN seulement —
 *  l'appelant lit la clé). Destinataires : celui qui signe (prend ou rend) ;
 *  et, de main en main, celui qui tenait la voiture avant. JAMAIS de
 *  diffusion (`dispo:*`, `ma:*`). Ids stables par protocole : idempotentes.
 *  `protokolliertVon` : le RÔLE qui a saisi (« Fuhrpark-Manager », « QR »). */
export function protokollMaMeldungen(neu, { vorherMaId = null, protokolliertVon = null } = {}) {
  if (!neu || !neu.id) return [];
  const art = neu.art === "uebernahme" ? "Übernahme" : neu.art === "rueckgabe" ? "Rückgabe" : null;
  if (!art) return [];
  const text = [`${art} ${neu.kennzeichen || ""}`.trim(), zeitText(neu.zeitpunkt || neu.ts),
    Number.isFinite(+neu.km) ? `km ${neu.km}` : null, `protokolliert von ${s(protokolliertVon) || (neu.selbstAbholung ? "QR (ohne Manager)" : "Fuhrpark")}`].filter(Boolean).join(" · ");
  const ziel = { tab: "profil", fzProtokoll: neu.id };
  const out = [];
  if (neu.maId) out.push({ an: "ma:" + neu.maId, typ: "fz_protokoll", prioritaet: "normal",
    titel: neu.art === "uebernahme" ? "Fahrzeug übernommen" : "Fahrzeug zurückgegeben", text,
    id: `fz-protokoll-ma:${neu.id}`, ziel });
  if (neu.art === "uebernahme" && vorherMaId && vorherMaId !== neu.maId)
    out.push({ an: "ma:" + vorherMaId, typ: "fz_protokoll", prioritaet: "normal",
      titel: "Fahrzeug weitergegeben", text: `${text} · übernommen von ${s(neu.maName) || "—"}`,
      id: `fz-protokoll-ma-vorher:${neu.id}`, ziel });
  return out;
}

/** LA CLOCHE d'un Papier-Protokoll déposé au Postfach : à la personne nommée
 *  sur la pièce seulement, et rien sans personne. */
export function papierMaMeldung(dok, { kennzeichen = "", protokolliertVon = null } = {}) {
  if (!dok || !dok.id || !dok.maId || dok.art !== "uebergabeprotokoll") return null;
  return { an: "ma:" + dok.maId, typ: "fz_protokoll", prioritaet: "normal", titel: "Papier-Protokoll abgelegt",
    text: [`Papier-Protokoll ${s(kennzeichen) || s(dok.kennzeichen)}`.trim(), zeitText(dok.createdAt || dok.ts),
      `protokolliert von ${s(protokolliertVon) || "Fuhrpark"}`].join(" · "),
    id: `fz-papier-ma:${dok.id}`, ziel: { tab: "profil", fzDokument: dok.id } };
}

// ------------------------------------------------------------
//  LE CLIC DE LA CLOCHE MA OUVRE LA PIÈCE (sous AN). L'app du Mitarbeiter
//  bascule sur l'onglet Profil (maZielTab) ; elle dépose ici la pièce visée,
//  que « Meine Übergabe-Protokolle » (Profil) ouvre en lecture. Mémoire de la
//  page seulement : rien n'est écrit, rien n'est lu ailleurs.
// ------------------------------------------------------------
let zielOffen = null;
const zielHoerer = new Set();
/** Dépose la pièce visée par une cloche (`ziel.fzProtokoll` / `ziel.fzDokument`). Vrai si déposée. */
export function fzZielMerken(z) {
  if (!z || typeof z !== "object" || !fahrzeugAkteAn()) return false;
  const id = s(z.fzProtokoll || z.fzDokument);
  if (!id) return false;
  zielOffen = { art: z.fzProtokoll ? "protokoll" : "papier", id };
  for (const f of zielHoerer) { try { f(); } catch { /* un lecteur tombé n'arrête pas les autres */ } }
  return true;
}
/** Prend (et retire) la pièce déposée, ou null. */
export function fzZielNehmen() { const z = zielOffen; zielOffen = null; return z; }
/** Écoute les dépôts (Profil déjà ouvert quand la cloche est cliquée). Rend le désabonnement. */
export function fzZielHoeren(f) { zielHoerer.add(f); return () => zielHoerer.delete(f); }

/** Les pièces d'UN Mitarbeiter (protocoles signés à son nom, Papier-Protokolle
 *  qui le nomment), la plus récente d'abord. */
export function meineStuecke(fp, maId) {
  const id = s(maId);
  if (!id) return [];
  const prot = bewegungen((fp && fp.protokolle) || []).filter((p) => p.maId === id).map((p) => ({ art: "protokoll", id: p.id, wann: p.wann, ref: p }));
  const pap = papierProtokolle((fp && fp.dokumente) || []).filter((d) => d.maId === id).map((d) => ({ art: "papier", id: d.id, wann: d.createdAt || d.ts || null, ref: d }));
  return [...prot, ...pap].sort((a, b) => s(b.wann).localeCompare(s(a.wann)));
}
