// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — LES ACTIONS REJOUÉES DANS LA COPIE DE L'ÉTAT (PUR, n'écrit rien dans l'app).
//  Sert à prouver que « ce qui est joué EST ce qui s'exécute » : l'option choisie est posée dans une copie de l'état BRUT, à
//  l'endroit où la main de l'app l'écrirait, puis la semaine est relue et recalculée comme n'importe quel état.
//  Ce que l'état ne range pas (envoi, demande de LN) ne change rien au calcul : rendu dans `ohneWirkung`.
// ============================================================
import { wocheEntpacken } from "../../../../v2/ziel/lesen/wocheEntpacken.js";
import { zellePerson } from "../../../../v2/personal/lesen/wocheLesen.js";
import { ART } from "../hand/_vertrag.js";
import { liste, txt, gleich, plusTage } from "./lesen.js";

/** Le nom inscrit aujourd'hui dans une case du Wochenplan ; null : la case n'existe pas (ou plus). */
export function zelleLesen(stand, { weekTag, block, tag, pi }) {
  const roh = liste(stand && stand.weeks).find((x) => x && x.tag === weekTag), w = roh ? wocheEntpacken(roh) : null;
  const p = w && w.blocks[block] && liste(w.blocks[block].pers)[pi], z = p && p.perDay && p.perDay[tag];
  return z ? zellePerson(z).name : null;
}

/** → { stand, gespielt: [aktionId], abgelehnt: [{ id, grund }], ohneWirkung: [aktionId] } */
export function aktionenNachspielen(stand, aktionen, { heute }) {
  let s = stand;
  const gespielt = [], abgelehnt = [], ohneWirkung = [];
  for (const a of liste(aktionen)) {
    const w = a.werte || {}, nein = (grund) => abgelehnt.push({ id: a.id, grund });
    if (a.art === ART.ersatz) {
      const roh = liste(s.weeks).find((x) => x && x.tag === w.weekTag), woche = roh ? wocheEntpacken(roh) : null;
      const p = woche && woche.blocks[w.block] && liste(woche.blocks[w.block].pers)[w.pi], z = p && p.perDay && p.perDay[w.tag];
      if (!z || !gleich(zellePerson(z).name, w.abwesender)) { nein("Der Plan hat sich geändert."); continue; }
      const neu = { ...z, gemeldet: w.ersatz, abgerechnet: "", maId: w.ersatzMaId || "", abMaId: "" };
      s = { ...s, weeks: s.weeks.map((x) => (x !== roh ? x : { ...woche, blocks: woche.blocks.map((b, i) => (i !== w.block ? b : { ...b, pers: b.pers.map((q, j) => (j !== w.pi ? q : { ...q, perDay: q.perDay.map((d, k) => (k === w.tag ? neu : d)) })) })) })) };
      gespielt.push(a.id);
    } else if (a.art === ART.fahrzeug) {
      if (!s.fuhrpark) { nein("Der Fuhrpark ist nicht gelesen."); continue; }
      // la main ouvre une nouvelle Zuordnung aujourd'hui et ferme celle d'avant (fuhrpark/repository.js)
      const zu = liste(s.fuhrpark.zuordnungen).map((z) => (String(z.fahrzeugId) === String(w.fahrzeugId) && (!z.bis || txt(z.bis).slice(0, 10) >= heute) ? { ...z, bis: plusTage(heute, -1) } : z)).filter((z) => !z.bis || !z.von || txt(z.bis) >= txt(z.von).slice(0, 10));
      s = { ...s, fuhrpark: { ...s.fuhrpark, zuordnungen: [...zu, { id: `spiel:${a.id}`, fahrzeugId: w.fahrzeugId, mitarbeiterId: w.mitarbeiterId, von: heute, bis: null }] } };
      gespielt.push(a.id);
    } else if (a.art === ART.belegen) {
      if (!Array.isArray(s.unterkuenfte)) { nein("Die Unterkünfte sind nicht gelesen."); continue; }
      s = { ...s, unterkuenfte: s.unterkuenfte.map((u) => (String(u.id) !== String(w.unterkunftId) ? u : { ...u, belegungen: [...liste(u.belegungen), { maId: w.maId, name: w.name, von: w.von, bis: w.bis }] })) };
      gespielt.push(a.id);
    } else ohneWirkung.push(a.id);
  }
  return { stand: s, gespielt, abgelehnt, ohneWirkung };
}
