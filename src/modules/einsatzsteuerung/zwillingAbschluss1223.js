// ============================================================
//  23.12 · LE ZWILLING D'UN KASTEN NE PERD PLUS PERSONNE.
//
//  Le Zwilling retient les messages d'un Kasten jusqu'à « Zwilling fertig ».
//  Il désigne ses Kästen par leur POSITION dans la semaine. Un Kasten effacé
//  ou copié plus haut décale les positions : le Zwilling couvrait alors le
//  chantier voisin, et « fertig » écrivait aux mauvaises personnes.
//  Ici : retrouver le Kasten par ses numéros de jour (`sid`), et dire case
//  par case ce qui a changé.
// ============================================================
import { clean } from "../../lib/format.js";

const sidsVon = (b) => ((b && b.days) || []).map((D) => clean(D && D.sid)).filter(Boolean);
const titelVon = (b) => clean(((b && b.titles) || []).find(Boolean));

/** Ce qui permet de retrouver chaque Kasten si les positions changent. */
export function kastenMerken(week, kaesten) {
  const blocks = (week && week.blocks) || [];
  return { anzahl: blocks.length, wer: (kaesten || []).map((bi) => ({ bi, sids: sidsVon(blocks[bi]), titel: titelVon(blocks[bi]) })) };
}

function stelleVon(w, blocks, gleichVieleKaesten) {
  const passt = (b) => (w.sids.length ? sidsVon(b).some((s) => w.sids.includes(s)) : !!w.titel && titelVon(b) === w.titel);
  if (blocks[w.bi] && passt(blocks[w.bi])) return w.bi;
  const treffer = blocks.reduce((l, b, i) => (passt(b) ? [...l, i] : l), []);
  if (treffer.length === 1) return treffer[0];
  // Aucun Kasten n'a été ajouté ni effacé : c'est le même, seul son contenu a changé.
  return gleichVieleKaesten && blocks[w.bi] ? w.bi : null;
}

/** Le Zwilling remis en face de ses Kästen. Même objet si rien n'a bougé,
 *  `null` si tous ses Kästen ont été effacés (il n'y a plus rien à finir). */
export function blaseAusrichten(blase, week) {
  if (!blase || !week || blase.tag !== week.tag || !Array.isArray(week.blocks)) return blase;
  if (!blase.kasten || !Array.isArray(blase.kasten.wer)) return blase;   // armé avant le 23.12 : rien pour le retrouver
  const gleich = blase.kasten.anzahl === week.blocks.length;
  const neu = new Map();
  for (const w of blase.kasten.wer) {
    const bi = stelleVon(w, week.blocks, gleich);
    if (bi != null) neu.set(w.bi, bi);
  }
  if (!neu.size) return null;
  const steht = gleich && neu.size === blase.kasten.wer.length && [...neu].every(([a, b]) => a === b);
  if (steht) return blase;
  const kaesten = (blase.kaesten || []).filter((bi) => neu.has(bi)).map((bi) => neu.get(bi));
  const seit = {};
  Object.entries(blase.seit || {}).forEach(([k, v]) => {
    const [bi, pi, d] = k.split("|");
    if (neu.has(Number(bi))) seit[`${neu.get(Number(bi))}|${pi}|${d}`] = v;
  });
  return { ...blase, kaesten, seit, kasten: kastenMerken(week, kaesten) };
}

/** Une case a-t-elle changé ? Seuls comptent les champs que la première photo
 *  portait : un Zwilling commencé avant une mise à jour ne réveille personne. */
export function zelleAnders(vorher, jetzt) {
  if (!vorher || !jetzt) return vorher !== jetzt && !!(vorher || jetzt);
  return Object.keys(vorher).some((f) => (vorher[f] ?? "") !== (jetzt[f] ?? ""));
}

/** Chaque case changée, avec qui la porte maintenant. `nurZeit` : la même
 *  personne, au même endroit, à une autre heure (on le dit, sans redemander
 *  de confirmer : ordre du 22.10). */
export function zwillingZellen(seit, jetzt) {
  const vorher = seit || {}, nachher = jetzt || {};
  return Object.keys(nachher).filter((k) => zelleAnders(vorher[k], nachher[k])).map((k) => {
    const a = vorher[k] || null, b = nachher[k];
    const [block, , tag] = k.split("|").map(Number);
    const nurZeit = !!a && !!clean(a.uhrzeit) && !!clean(b.uhrzeit) && !zelleAnders({ ...a, uhrzeit: b.uhrzeit }, b);
    return { maId: clean(b.maId), block, tag, nurZeit, alt: clean(a && a.uhrzeit), neu: clean(b.uhrzeit) };
  }).filter((z) => z.maId).sort((x, y) => x.tag - y.tag || x.block - y.block)
    .filter((z, i, l) => l.findIndex((x) => x.maId === z.maId && x.block === z.block && x.tag === z.tag) === i);
}
