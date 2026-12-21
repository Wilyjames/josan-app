// ============================================================
//  HOTFIX LN-PAPIER · PHASE 3 (13.11.2026, propriétaire) — PLUSIEURS LN
//  PAPIER SUR LA MÊME BAUSTELLE, CHACUN AVEC SON LEISTUNGSZEITRAUM.
//  « Le LN-Manager peut le faire PLUSIEURS FOIS sur la même Baustelle. Pour
//  CHAQUE dépôt, il règle le Leistungszeitraum (von → bis), que la Baustelle
//  dure plusieurs jours, semaines ou mois. »
//
//  Sous AN de `ln:vorbereitet_nur_auf_wunsch` seulement, et pour qui écrit le
//  LN (lnb, master, chefin : `lnPapierDarf`). Sous AUS rien ici n'est appelé :
//  les appelants gardent leur chemin d'hier, mot pour mot.
//
//  LA RÈGLE
//   · Un dépôt n'en REMPLACE jamais un autre. Il se pose, dans chaque
//     Baustellenbox (`semaine|bloc`) que touche sa période, sur le PREMIER
//     jour de la période qui ne porte pas encore de Nachweis propre. La
//     question « Geprüften Leistungsnachweis ersetzen? » ne se pose plus.
//   · Le rec porte `zeitraum: { von, bis }` (porte `lnHochladen`, inchangée)
//     et devient « whatsapp » (porte `alsErhalten`, décision (a) du 12.11 :
//     le dépôt du LN-Manager vaut acceptation).
//   · Il couvre tous les jours de SA période dans la box (`deckenderLn`,
//     n°207) ; la clôture du mois les lit aussi (abschluss/logic.js,
//     `lnDeckung`). Les jours hors des périodes déposées restent ouverts.
//   · Deux périodes peuvent se suivre ou se chevaucher : chaque fichier reste.
//   · Le même fichier deux fois : une seule fiche. Le magasin range par
//     contenu (`saveFile(…, { einmal: true })`, empreinte SHA-256) : le même
//     contenu rend le même id, et la box qui le porte déjà est sautée.
//   · Pas de magasin neuf, pas de migration : state:ln et le magasin de
//     fichiers d'aujourd'hui.
//  docs/schalter/ln-vorbereitet-nur-auf-wunsch.md, section « Phase 3 ».
// ============================================================
import { lnVorbereitetNurAufWunsch, lnPapierDarf, lnPapierDatei } from "./lnPapier.js";
import { lnRecMitInhalt } from "../modules/ln/logic.js";
import { dayDate, isoDay } from "./dates.js";
import { saveFile } from "./files.js";
import { uid } from "./format.js";

/** Le magasin par contenu, réservé au LN (comme les dépôts LN de ln/hooks.js, banc d1-ln-teilt-nur-mit-ln). */
const lnDateiSpeichern = (pf) => saveFile(uid(), pf, { einmal: true, nurIn: "state:ln" });

export const LN_PAPIER_MEHRFACH_KEIN_RECHT = "Keine Berechtigung: nur LN-Management, Geschäftsführung und Master laden den Papier-LN hoch.";
export const LN_PAPIER_MEHRFACH_AUS = "Mehrere Papier-LN je Baustelle sind nicht eingeschaltet.";
export const LN_PAPIER_ZEITRAUM_FEHLT = "Leistungszeitraum unvollständig — „von“ und „bis“ angeben";
export const LN_PAPIER_KEIN_ZIEL = "Keine Baustelle im Leistungszeitraum";
export const LN_PAPIER_MEHRFACH_OK = "Papier-LN hinzugefügt — Leistungszeitraum";
export const LN_PAPIER_MEHRFACH_SCHON = "Dieser Papier-LN ist schon erfasst";
export const LN_PAPIER_DIALOG_TITEL = "Papier-LN hochladen — Leistungszeitraum";

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Sous AN et pour lnb/master/chefin : le dépôt multiple remplace la question « ersetzen ». */
export function lnPapierMehrfachGilt(drole) {
  return lnVorbereitetNurAufWunsch() && lnPapierDarf(drole);
}

/** La période d'un dépôt, bornes rangées. null si une borne manque ou n'est pas une date. */
export function lnPapierZeitraum(von, bis) {
  const a = String(von || "").trim(), b = String(bis || "").trim();
  if (!ISO.test(a) || !ISO.test(b)) return null;
  return a <= b ? { von: a, bis: b } : { von: b, bis: a };
}

/** Défaut du dialogue : les jours de la Baustelle (du 1er au dernier jour au plan,
 *  toutes semaines confondues). `ziele` = `zielBefund(weeks, { name })` sans borne. */
export function lnPapierStandardZeitraum(weeks, ziele) {
  let von = null, bis = null;
  for (const z of ziele || []) {
    const w = (weeks || [])[z.wi];
    if (!w || !w.monday) continue;
    for (const d of z.tage || []) {
      const iso = isoDay(dayDate(new Date(w.monday), d));
      if (!iso) continue;
      if (!von || iso < von) von = iso;
      if (!bis || iso > bis) bis = iso;
    }
  }
  return von && bis ? { von, bis } : null;
}

/** La clé du dépôt dans une box : le 1er jour de la période (dans cette box)
 *  sans Nachweis propre. null : chaque jour de la période en porte déjà un. */
export function lnPapierMehrfachKey(lnState, z) {
  const ln = lnState && typeof lnState === "object" ? lnState : {};
  for (const d of (z && z.tage) || []) {
    const k = `${z.weekTag}|${z.bi}|${d}`;
    if (!lnRecMitInhalt(ln[k])) return k;
  }
  return null;
}

/** La box porte-t-elle déjà CE fichier (même contenu = même id au magasin) ? */
export function lnPapierSchonInBox(lnState, z, fileId) {
  if (!fileId || !z) return false;
  const prefix = `${z.weekTag}|${z.bi}|`;
  for (const [k, r] of Object.entries(lnState || {})) {
    if (!k.startsWith(prefix) || !/^\d+$/.test(k.slice(prefix.length))) continue;
    if (r && r.fileId === fileId) return true;
  }
  return false;
}

/** LE DÉPÔT. Rend `{ geschrieben, schonDa, ohneFreienTag, fileId, zeitraum }`.
 *  - `ziele` : les boxes de la Baustelle dans la période (`ablageZiele`) ;
 *  - `repo` : `lnManagementRepository` (portes `lnHochladen`, `alsErhalten`) ;
 *  - `lnLesen()` : state:ln ; `dateiSpeichern(pf)` : l'id au magasin (contenu ; défaut : `saveFile(…, { einmal, nurIn: "state:ln" })`) ;
 *  - `vorhanden` : `{ dateiId, name }` d'un document déjà au Datencenter. */
export async function lnPapierMehrfachAblegen({ ziele, file = null, vorhanden = null, von, bis, akteur = "", drole = null,
  repo, lnLesen, dateiSpeichern = lnDateiSpeichern, ruf = null } = {}) {
  if (!lnVorbereitetNurAufWunsch()) throw new Error(LN_PAPIER_MEHRFACH_AUS);
  if (!lnPapierDarf(drole)) throw new Error(LN_PAPIER_MEHRFACH_KEIN_RECHT);
  const zeitraum = lnPapierZeitraum(von, bis);
  if (!zeitraum) throw new Error(LN_PAPIER_ZEITRAUM_FEHLT);
  const liste = (ziele || []).filter((z) => z && z.weekTag && z.bi != null && (z.tage || []).length);
  if (!liste.length) throw new Error(LN_PAPIER_KEIN_ZIEL);
  let fileId, fname;
  if (vorhanden && vorhanden.dateiId) { fileId = vorhanden.dateiId; fname = vorhanden.name || ""; }
  else {
    const pf = await lnPapierDatei(file);   // photo → PDF ; PDF contrôlé
    if (!pf) throw new Error(LN_PAPIER_MEHRFACH_AUS);
    fileId = await dateiSpeichern(pf);
    fname = pf.name || "";
  }
  const lotRuf = ruf || ("p3-" + Math.random().toString(36).slice(2, 10) + "-" + Date.now().toString(36));
  const geschrieben = [], schonDa = [], ohneFreienTag = [];
  for (const z of liste) {
    const ln = (await lnLesen()) || {};
    if (lnPapierSchonInBox(ln, z, fileId)) { schonDa.push(z); continue; }
    const key = lnPapierMehrfachKey(ln, z);
    if (!key) { ohneFreienTag.push(z); continue; }
    const r = await repo.lnHochladen({ key, fileId, fname, akteur, baustelle: z.title,
      von: zeitraum.von, bis: zeitraum.bis, tage: z.tage, clientRequestId: `${lotRuf}-${key}` });
    if (r && r.rec) await repo.alsErhalten({ key, rec: r.rec, akteur, baustelle: z.title, wer: akteur });
    geschrieben.push({ z, key });
  }
  return { geschrieben, schonDa, ohneFreienTag, fileId, zeitraum };
}

/** Le mot de l'écran après le dépôt. */
export function lnPapierMehrfachText(r, tt = (s) => s) {
  if (!r) return "";
  if (!r.geschrieben.length && r.schonDa.length) return tt(LN_PAPIER_MEHRFACH_SCHON);
  const z = r.zeitraum || {};
  const n = r.geschrieben.length;
  const de = (iso) => String(iso || "").split("-").reverse().join(".");   // nav37b …yx8x : la date se lit en allemand (13.07.2026), pas en ISO
  return `${tt(LN_PAPIER_MEHRFACH_OK)} ${de(z.von)} – ${de(z.bis)} · ${n} ${n === 1 ? tt("Baustelle") : tt("Baustellen")}`;
}

/** Défaut du dialogue OUVERT DEPUIS UNE BOX (écran 07) : la box elle-même, de son 1er à son
 *  dernier jour au plan (`box.von` → `box.bis`, ln/management.js). M4 …f29y (14.11 00:37Z) : le
 *  Wortlaut (« régler pour chaque dépôt le Leistungszeitraum (jours, semaines ou mois) ») ne fixe
 *  pas le défaut → la semaine de la box ; le LN-Manager élargit lui-même. null si la box n'a pas de jours. */
export function lnPapierBoxZeitraum(box) {
  const iso = (d) => (d instanceof Date ? (isNaN(d) ? "" : isoDay(d)) : String(d || "").slice(0, 10));
  return box ? lnPapierZeitraum(iso(box.von), iso(box.bis)) : null;
}
