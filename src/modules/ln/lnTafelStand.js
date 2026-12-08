// ============================================================
//  R35 · 28.10.2026 — N1 + PF1 (Staging, Écran-Tester) : UN LN, UNE LECTURE.
//
//  N1 : après « 🗂 LN selbst hochladen » par le LN-Management, la box disait
//  encore « Quelle: 👷 Mitarbeiter » (la pièce papier d'avant) et ne montrait
//  aucun fichier : on ne voyait pas QUEL LN « Vorschlag akzeptieren » allait
//  accepter. La box lit désormais TOUTES les remises de sa période, la plus
//  récente d'abord, chacune avec sa source et son fichier.
//
//  PF1 : le Postfach disait « Empfangen — zu prüfen » d'un LN que la tafel
//  disait « akzeptiert » : deux dérivations. Le Postfach lit maintenant le
//  statut de la box par LA fonction de la tafel (`lnBaustellenboxen`, qui
//  appelle `boxStatus`) — aucune seconde dérivation.
//  PUR.
// ============================================================
import { lnBaustellenboxen } from "./management.js";
import { quelleMeta } from "./logic.js"; import { lnRecZaehltNicht } from "./digitalOhneDokument.js";   // M3 08.12

const txt = (v) => String(v == null ? "" : v).trim();

/** R3.5.1 · L-B2 — LA provenance d'une remise, en mots : la tafel
 *  (LnEinreichungen) et le Postfach (`herkunftText` des dossiers classiques)
 *  lisent cette seule fonction. Sans `quelle` (rec v1) : Sakra, comme
 *  `quelleVon`. Le Postfach disait « Papier » de toute remise portant un
 *  fichier ; la tafel disait « Mitarbeiter » de la même. */
export function quelleText(quelle) {
  const m = quelleMeta(txt(quelle) || "sakra");
  return `Quelle: ${m.ic} ${m.label}`;
}

/** Les remises (pièces déposées) d'une box de la tafel, la plus récente
 *  d'abord ; sans horodatage, après les datées. Chaque remise porte sa source
 *  (`quelle`, « sakra » quand un rec ancien ne la dit pas), son fichier et
 *  qui l'a déposée. */
export function lnEinreichungen(box, lnState) {
  const st = lnState && typeof lnState === "object" ? lnState : {};
  const out = [];
  const gesehen = new Set();
  for (const t of (box && Array.isArray(box.tage) ? box.tage : [])) {
    const rec = t && st[t.key];
    if (!rec || typeof rec !== "object") continue;
    const fileId = txt(rec.fileId);
    if (!fileId && !["hochgeladen", "digital", "geprueft", "abgelehnt"].includes(txt(rec.st))) continue;
    if (lnRecZaehltNicht(rec)) continue;   // M3 08.12 : « digital » sans document n'est pas une remise
    const id = fileId || t.key;
    if (gesehen.has(id)) continue;
    gesehen.add(id);
    out.push({ key: t.key, d: t.d, quelle: txt(rec.quelle) || "sakra", fileId: fileId || null,
      fname: txt(rec.fname), wer: txt(rec.wer) || null, ts: txt(rec.ts) || null, st: txt(rec.st) || null });
  }
  return out.sort((a, b) => (b.ts || "").localeCompare(a.ts || ""));
}

/** Le statut de chaque box de la tafel, par Kasten (`<wtag>|<bi>`) : ce que
 *  la tafel affiche, tel qu'elle le calcule. `null` quand le plan n'est pas lu. */
export function lnTafelStaende(weeks, lnState, { sd = null, dokumente = null } = {}) {
  if (!Array.isArray(weeks) || !lnState || typeof lnState !== "object") return null;
  const m = new Map();
  for (const w of weeks) {
    if (!w || !Array.isArray(w.blocks)) continue;
    for (const box of lnBaustellenboxen(w, lnState, sd, dokumente)) {
      m.set(`${txt(w.tag)}|${box.bi}`, {
        lnStatus: box.lnStatus, quelle: box.quelle || "",
        // la box porte sa période dans `von`/`bis` : qui l'a confirmée est `akteur`
        von: (box.boxRec && txt(box.boxRec.akteur)) || null,
        am: (box.boxRec && (txt(box.boxRec.ts) || txt(box.boxRec.am))) || null,
      });
    }
  }
  return m;
}
