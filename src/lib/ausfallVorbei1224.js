// A1 · 24.12.2026 — UNE SCHICHT SANS BESETZUNG D'UN JOUR PASSÉ NE SE SAUVE PLUS. Le serveur garde le fait « Schicht ohne Besetzung · 23.12. » ouvert ; le 24.,
// la bande du Wochenplan disait encore « Zuerst : » avec elle et proposait un remplaçant pour hier. Elle reste dans la liste, après ce qui peut encore se faire. PUR.
import { berlinTag } from "./dates.js";

/** @param {object} e   un cas de la file (`tag` ou `frist` : le jour de la Schicht, ISO)
 *  @param {number|Date} [jetzt]   sans instant : maintenant */
export function ausfallVorbei(e, jetzt = new Date()) {
  if (!e || e.regel !== "ausfall") return false;
  const m = /^\d{4}-\d{2}-\d{2}/.exec(String(e.tag || e.frist || "")), heute = berlinTag(new Date(jetzt));
  return Boolean(m && heute && m[0] < heute);
}

/** La même liste, ces cas-là à la fin, l'ordre gardé ; sans aucun d'eux, le même tableau. */
export function vorbeiZuletzt(liste, jetzt = new Date()) {
  if (!Array.isArray(liste) || !liste.some((e) => ausfallVorbei(e, jetzt))) return liste;
  return [...liste.filter((e) => !ausfallVorbei(e, jetzt)), ...liste.filter((e) => ausfallVorbei(e, jetzt))];
}
