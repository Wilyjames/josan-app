// ============================================================
//  FAUTE-A2-modules-01 · 13.11.2026 — « RÜCKGÄNGIG » D'UNE SUPPRESSION
//  REMET AUSSI LES AVIS DANS L'ÉTAT D'AVANT.
//
//  Supprimer une Schicht (App.jsx `delSchichtAusfuehren` → `meldeEntfernt`)
//  fait deux choses chez chaque MA du jour :
//   · celui qui avait CONFIRMÉ reçoit « Aus Schicht entfernt — du bist für
//     diesen Einsatz NICHT mehr eingeplant » (typ `schicht_entfernt`, kritisch) ;
//   · celui qui n'avait PAS répondu perd sa cloche « Neue Schicht zugewiesen —
//     bitte bestätigen » (`schichtGlockenErledigen`).
//  L'annulation rendait le Kasten et laissait ces deux avis : le plan disait
//  « eingeplant », la cloche disait « NICHT mehr eingeplant ».
//
//  Ce fichier défait les deux, PAR LE MÊME CANAL que la création :
//   ① l'avis `schicht_entfernt` de CETTE case (semaine, Kasten, jour) est
//     retiré par le dépôt des notifications (`meldungenVomTyp` puis
//     `zurueckziehenAlle`, la porte de retrait que `schichtGlockenErledigen`
//     utilise déjà) ;
//   ② celui qui n'avait pas confirmé retrouve sa cloche « bitte bestätigen »
//     si elle a été retirée : on la repose par `melde`, la porte même du bouton
//     « Plan an alle senden » (planSenden.js : `melde(avis)`), qui ne laisse
//     partir une cloche d'affectation QUE si le plan a déjà été envoyé à cet
//     homme (`schichtFreigegeben`). La planification reste silencieuse
//     (planStille.js) : rien ne sonne qui n'avait déjà sonné. Une cloche
//     encore ouverte qui couvre la Schicht (cloche groupée `ziel.schichten`)
//     n'est pas doublée ;
//   ③ les clés de déduplication de l'écran (retrait et pose) sont rendues :
//     une VRAIE suppression plus tard préviendra de nouveau.
//  Celui qui avait confirmé garde sa confirmation (conf2 n'a jamais été
//  touché par la suppression) : rien d'autre à lui dire.
//
//  Ne jette jamais : l'annulation du plan est déjà faite, un avis qui ne
//  repart pas se dit dans la console, pas dans un toast de plus.
// ============================================================
import { effektiveZelle } from "../../lib/woche.js";
import { clean } from "../../lib/format.js";
import { notificationsRepository } from "../notifications/repository.js";
import { schichtZuweisungNotif, SCHICHT_ANTWORT_TYPEN } from "../notifications/ereignisse.js";

export const ENTFERNT_TYP = "schicht_entfernt";

/** Les personnes que l'annulation REND au plan : effectives dans `vorher`, et
 *  plus les mêmes dans `nachher` (case vidée par la suppression). */
export function wiederEingeplante(vorher, nachher) {
  const out = [];
  const pv = (vorher && Array.isArray(vorher.pers)) ? vorher.pers : [];
  const pn = (nachher && Array.isArray(nachher.pers)) ? nachher.pers : [];
  const titel = (vorher && Array.isArray(vorher.titles)) ? vorher.titles : [];
  pv.forEach((p, pi) => {
    for (let t = 0; t < 7; t++) {
      const a = effektiveZelle(p && p.perDay && p.perDay[t]);
      if (!a.name) continue;
      const q = pn[pi];
      const b = effektiveZelle(q && q.perDay && q.perDay[t]);
      if (b.name === a.name && b.maId === a.maId) continue;
      out.push({ pi, tag: t, name: a.name, maId: a.maId || null,
        baustelle: clean(titel[t]) || clean(titel.find((x) => clean(x))) || "—" });
    }
  });
  return out;
}

/** Les ids des avis « Aus Schicht entfernt » d'une personne pour CETTE case. */
export function entferntAvisIds(liste, { maId, weekTag, block, tag } = {}) {
  const id = clean(maId);
  if (!id) return [];
  return (Array.isArray(liste) ? liste : [])
    .filter((n) => n && n.id && n.typ === ENTFERNT_TYP && !n.zurueckgezogen_am && n.an === "ma:" + id
      && n.ziel && String(n.ziel.weekTag) === String(weekTag)
      && Number(n.ziel.block) === Number(block) && Number(n.ziel.tag) === Number(tag))
    .map((n) => n.id);
}

/** Une cloche « bitte bestätigen » encore ouverte couvre-t-elle CETTE Schicht de cette personne ?
 *  Cloche simple (ziel.block/tag) ou groupée (ziel.schichten). */
export function glockeOffen(liste, { maId, weekTag, block, tag, pi = 0 } = {}) {
  const id = clean(maId);
  if (!id) return false;
  return (Array.isArray(liste) ? liste : []).some((n) => {
    if (!n || n.zurueckgezogen_am || n.an !== "ma:" + id || !SCHICHT_ANTWORT_TYPEN.includes(n.typ)) return false;
    const z = n.ziel || {};
    if (String(z.weekTag) !== String(weekTag)) return false;
    if (Array.isArray(z.schichten) && z.schichten.length) return z.schichten.some((x) => x && Number(x.block) === Number(block) && Number(x.tag) === Number(tag) && Number(x.pi == null ? 0 : x.pi) === Number(pi));
    return Number(z.block) === Number(block) && Number(z.tag) === Number(tag);
  });
}

/** L'annulation d'une suppression, côté avis.
 *  @param {object}   p
 *  @param {Array}    p.eintraege   les photos de l'annulation `{ wi, bi, vorher, nachher }`
 *  @param {Function} p.weekTagVon  (eintrag) => le tag de la semaine
 *  @param {Function} [p.maIdVon]   (name) => id, quand la case n'en porte pas
 *  @param {Function} p.bestaetigt  (personne) => true si elle avait confirmé
 *  @param {Function} p.melde       la porte d'envoi de l'écran (celle du bouton « Plan an alle senden »)
 *  @param {object}   [p.schluessel] { entfernt: Set, zuweis: Set } — les clés de dédup de l'écran
 *  @param {object}   [p.repo]      le dépôt des notifications
 *  @returns {Promise<{personen:number, zurueckgezogen:number, zugewiesen:number}>} */
export async function meldeWieder({ eintraege = [], weekTagVon, maIdVon = null, bestaetigt = () => false,
  melde = null, schluessel = null, repo = notificationsRepository } = {}) {
  const personen = [];
  for (const e of Array.isArray(eintraege) ? eintraege : []) {
    if (!e) continue;
    const weekTag = typeof weekTagVon === "function" ? weekTagVon(e) : null;
    if (weekTag == null || weekTag === "") continue;
    for (const p of wiederEingeplante(e.vorher, e.nachher)) {
      const maId = clean(p.maId) || (typeof maIdVon === "function" ? clean(maIdVon(p.name)) : "");
      if (!maId) continue;   // un homonyme ne désigne personne (n°152)
      personen.push({ ...p, maId, weekTag, block: e.bi, wi: e.wi });
    }
  }
  if (!personen.length) return { personen: 0, zurueckgezogen: 0, zugewiesen: 0 };

  // ③ les clés de l'écran : la prochaine vraie suppression (ou pose) prévient de nouveau
  for (const p of personen) {
    if (schluessel && schluessel.entfernt && typeof schluessel.entfernt.delete === "function")
      schluessel.entfernt.delete(`${p.weekTag}:${p.block}:${p.tag}:${p.pi}:${p.maId}`);
    if (schluessel && schluessel.zuweis && typeof schluessel.zuweis.delete === "function")
      schluessel.zuweis.delete(`${p.weekTag}:${p.block}:${p.tag}:${p.maId}`);
  }

  // ① l'avis « NICHT mehr eingeplant » de chaque case rendue tombe
  let zurueckgezogen = 0;
  try {
    const liste = await repo.meldungenVomTyp([ENTFERNT_TYP]);
    const ids = [...new Set(personen.flatMap((p) => entferntAvisIds(liste, p)))];
    if (ids.length) {
      const r = await repo.zurueckziehenAlle(ids);
      zurueckgezogen = (r && Number(r.entfernt)) || 0;
    }
  } catch (err) {
    console.warn("[rueckgaengig] Entfernt-Hinweis blieb stehen", err);
  }

  // ② qui n'avait pas confirmé retrouve sa cloche, si elle n'est plus là
  let zugewiesen = 0;
  const offen = personen.filter((p) => { try { return !bestaetigt(p); } catch { return true; } });
  if (offen.length && typeof melde === "function") {
    let glocken = null;
    try { glocken = await repo.meldungenVomTyp(SCHICHT_ANTWORT_TYPEN); } catch (err) { console.warn("[rueckgaengig] Glocken nicht lesbar", err); }
    if (Array.isArray(glocken)) {   // illisible : on ne repose rien plutôt que doubler une cloche
      for (const p of offen) {
        if (glockeOffen(glocken, p)) continue;
        if (schluessel && schluessel.zuweis && typeof schluessel.zuweis.add === "function")
          schluessel.zuweis.add(`${p.weekTag}:${p.block}:${p.tag}:${p.maId}`);
        try {
          const ok = await melde(schichtZuweisungNotif(p.maId, p.baustelle, { wi: p.wi, weekTag: p.weekTag, block: p.block, tag: p.tag }));
          if (ok !== false) zugewiesen++;
        } catch (err) { console.warn("[rueckgaengig] Zuweisung nicht gesendet", err); }
      }
    }
  }
  return { personen: personen.length, zurueckgezogen, zugewiesen };
}
