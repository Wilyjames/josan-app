// ============================================================
//  V2 · §4.2 [T14] (clé concept:v2_parcours_1222) — L'EFFET DE TOUTE LA SÉLECTION, avant d'écrire.
//  Concept : « Calculer sur toute la sélection et relire les données à l'application. Conserver le chemin de sauvegarde existant. »
//
//  Les deux feuilles du Kasten (« Tag duplizieren », « Änderungen übertragen ») écrivent plusieurs jours d'un coup. Ici : la
//  semaine « comme si », bâtie par les MÊMES fonctions que l'écriture (tagDuplizieren, aenderungUebertragen), puis les
//  calculs du bandeau d'après (wirkungRechnen.js). `frischDann` relit la semaine au magasin juste avant le geste.
//  PUR (sauf la relecture, injectable). Rien n'est écrit ici ; aucun montant.
// ============================================================
import { tagDuplizieren } from "../../../lib/tagDuplizieren.js";
import { aenderungUebertragen, uebPostenFuer } from "../../../lib/aenderungUebertragen.js";
import { wocheNochFrisch } from "../../../lib/duplikationFrisch.js";
import { parcoursAn } from "../../../lib/parcours1222.js";
import { stundenWirkung, arbzgWirkung, abdeckungWirkung } from "../../einsatzsteuerung/planWirkung/wirkungRechnen.js";

export const AUSWAHL_VERALTET = "Die Woche wurde inzwischen geändert (anderes Gerät oder noch nicht gespeichert). Es wurde nichts geschrieben — bitte kurz warten und erneut wählen.";

/** Les jours de CETTE semaine que le geste écrira, et si le lundi suivant en est. */
export function auswahlTage(bogen, art, gesperrt = () => false) {
  const alle = ((bogen && bogen.ziele) || []).filter((d) => Number.isInteger(d) && d !== bogen.von && !gesperrt(d));
  const wahl = art === "dup" ? alle.filter((d) => bogen.modi && bogen.modi[d] && bogen.modi[d] !== "ueberspringen") : alle;
  return { tage: wahl.filter((d) => d < 7), naechsteWoche: wahl.includes(7) };
}

/** La semaine « comme si » tous les jours choisis étaient écrits. `week` n'est pas touchée. null : rien à écrire. */
export function wocheMitAuswahl(week, bogen, art, gesperrt) {
  const vorher = week && week.blocks && bogen ? week.blocks[bogen.bi] : null;
  if (!vorher) return null;
  const { tage } = auswahlTage(bogen, art, gesperrt);
  let b = JSON.parse(JSON.stringify(vorher)), n = 0;
  for (const d of tage) {
    const r = art === "dup" ? tagDuplizieren(b, bogen.von, d, { modus: bogen.modi[d], teile: bogen.teile })
      : aenderungUebertragen(b, bogen.von, d, { posten: uebPostenFuer(vorher, b, bogen.von, bogen.posten || []), modus: bogen.modus });
    if (r.refus) continue;
    b = r.block; n++;
  }
  return n ? { ...week, blocks: week.blocks.map((x, i) => (i === bogen.bi ? b : x)) } : null;
}

/** L'effet : { tage, naechsteWoche, minuten, personen, arbzg:[{name,tagKurz}], besetzung:{vor,nach}|null }, ou null sans sélection. */
export function auswahlWirkung(week, bogen, art, gesperrt) {
  const { tage, naechsteWoche } = auswahlTage(bogen, art, gesperrt);
  if (!tage.length && !naechsteWoche) return null;
  const neu = tage.length ? wocheMitAuswahl(week, bogen, art, gesperrt) : null;
  const st = neu ? stundenWirkung(week, neu) : [];
  const ab = neu ? abdeckungWirkung(week, neu, new Map([[bogen.bi, new Set(tage)]])) : [];
  const je = new Map();
  for (const x of neu ? arbzgWirkung(week, neu).neu : []) je.set(`${x.name}|${x.tag}`, { name: x.name, tagKurz: x.tagKurz });
  return { tage, naechsteWoche, minuten: st.reduce((s, x) => s + x.deltaMin, 0), personen: st.length, arbzg: [...je.values()],
    besetzung: ab.length ? { vor: ab.reduce((s, x) => s + x.fehltVor, 0), nach: ab.reduce((s, x) => s + x.fehltNach, 0) } : null };
}

let laeuft = false;
/** Le geste, après relecture. AUS : le geste tout de suite, comme hier. AN : la semaine a changé entre-temps → rien n'est écrit, on le dit. */
export async function frischDann(week, geste, melden, { lesen = wocheNochFrisch } = {}) {
  if (!parcoursAn()) return geste();
  if (laeuft) return undefined;   // un second tap pendant la relecture n'écrit pas deux fois
  laeuft = true;
  try {
    if (!(await lesen(week))) { melden(AUSWAHL_VERALTET); return undefined; }
    return geste();
  } finally { laeuft = false; }
}
