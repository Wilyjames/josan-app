// ============================================================
//  A2-TERRAIN · 23.12.2026, lot 27 (tranché par COORD4) — « AKZEPTIEREN » D'UNE CARTE ENTIÈRE : D'ABORD LES FICHIERS.
//
//  Clé `ln:box_datei_zuerst_1223`, livrée AUS (fiche docs/schalter/ln-box-datei-zuerst-1223.md).
//  Sur la ligne d'un LN, « Akzeptieren » reste fermé tant que le fichier n'est pas ouvert ; sur la carte du Zeitraum, non.
//  Même règle, mêmes fonctions (`ungeleseneDateien`) : ce que la carte acceptera, moins ce qui est déjà décidé.
//  Une remise sans fichier (digital) ne ferme rien, comme sur la ligne. PUR, sauf la clé.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { ungeleseneDateien } from "./management.js";
import { lnRecAkzeptiert } from "./logic.js";
import { lnRecZaehltNicht } from "./digitalOhneDokument.js";
import { lnEinreichungen } from "./lnTafelStand.js";
import { abgelehnteTage } from "./abgelehnteTage.js";

export const BOX_DATEI_SCHALTER = "ln:box_datei_zuerst_1223";
export function boxDateiZuerstAn() { try { return schalterAn(BOX_DATEI_SCHALTER) === true; } catch { return false; } }

/** Les fichiers que « Akzeptieren » de la carte accepterait, chacun une fois : [{ fileId, fname }]. `gelesen` : Set de fileId ; absent = tous. */
export function boxDateien(box, lnState, gelesen = null) {
  const da = new Map(), st = lnState && typeof lnState === "object" ? lnState : {};
  for (const t of (box && Array.isArray(box.tage) ? box.tage : [])) {
    const rec = t && st[t.key];
    if (!rec || typeof rec !== "object" || lnRecAkzeptiert(rec) || rec.st === "abgelehnt" || lnRecZaehltNicht(rec) || t.lnStatus === "akzeptiert") continue;
    for (const d of ungeleseneDateien({ rec, fileId: rec.fileId, fname: rec.fname }, gelesen)) if (!da.has(d.fileId)) da.set(d.fileId, { fileId: d.fileId, fname: d.fname || "" });
  }
  return [...da.values()];
}

/** Les LN refusés d'une carte où plus rien n'attend : { abgelehnt, alle } ; null = la question ne se pose pas. L'état est celui que la carte affiche
 *  (`boxStatus` : « abgelehnt » = refusé, et aucune remise plus neuve n'attend). Accepter la carte accepterait le jour refusé sans nouveau LN. */
export function boxAbgelehnt(box, lnState) {
  if (!box || box.lnStatus !== "abgelehnt") return null;
  const l = lnEinreichungen(box, lnState), n = l.filter((e) => e.st === "abgelehnt").length;
  return n ? { abgelehnt: n, alle: n === l.length } : null;
}

/** 24.12.2026 — combien de jours de la carte « Akzeptieren » laissera refusés (dit AVANT le clic ; la porte relit l'état frais). */
export function boxBleibtAbgelehnt(box, lnState) {
  if (!box || !box.key || !Array.isArray(box.zaehlendTage)) return 0;
  return abgelehnteTage(lnState, { tag: String(box.key).split("|").slice(0, -2).join("|"), bi: box.bi, tage: box.zaehlendTage }).length;
}
