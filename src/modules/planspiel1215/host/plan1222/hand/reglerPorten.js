// PLAN 1222 · HAND — les réglages : les MÊMES lectures et le MÊME pont que « Einstellen » de la ville (host/gestenBruecke.js).
import { LESER, rechteAus } from "../../quellen.js";
import { einstellenBauen } from "../../gestenBruecke.js";

const FELD = { vertretung: "regler", frist: "regler", soll: "soll", selbst: "selbst", autonomie: "autonomie" };
/** → { heute, bruecke } ; null : la source n'a pas répondu. */
export async function reglerLesen(sorte, key, profil, leser = LESER) {
  const feld = FELD[sorte];
  const q = await Promise.resolve().then(() => leser[feld]({ profil })).catch(() => null);
  if (!q || q.fehler) return null;
  const quellen = { [feld]: q };
  return { heute: heuteWert(key, quellen), bruecke: einstellenBauen({ profil, quellen, rechte: rechteAus(quellen, profil) }) };
}
/** La valeur en vigueur d'une clé (mêmes lignes que la ville) ; undefined : pas dans la lecture. */
export function heuteWert(key, q) {
  let m;
  if ((m = /^profil\.([a-z]+)\.vertretung$/.exec(key))) { const z = ((q.regler || {}).matrix || []).find((x) => x && x.profil === m[1]); return z ? z.vertretung || null : undefined; }
  if ((m = /^frist\.([a-z]+)\.(.+)$/.exec(key))) { const z = ((q.regler || {}).fristen || []).find((x) => x && x.art === m[1] && x.element === m[2] && (x.portee || "firma") === "firma"); return z ? Number(z.wert) : undefined; }
  if ((m = /^soll\.(gesamt|glied\.[2-57])$/.exec(key))) { const z = ((q.soll || {}).soll || []).find((x) => x && x.ziel === m[1].replace(".", ":")); return z && z.wert != null ? Math.round(Number(z.wert) * 1000) / 10 : undefined; }
  if (key === "selbst.global") { const s = q.selbst || {}; return typeof s.global === "number" ? s.global : (s.global && typeof s.global.stufe === "number" ? s.global.stufe : undefined); }
  if ((m = /^selbst\.bereich\.([a-z_]+)$/.exec(key))) { const z = ((q.selbst || {}).bereiche || []).find((x) => x && (x.bereich === m[1] || x.id === m[1])); return z ? z.stufe ?? null : undefined; }
  if ((m = /^autonomie\.(.+)$/.exec(key))) { const z = ((q.autonomie || {}).zeilen || []).find((x) => x && x.id === m[1]); return z && typeof z.stufe === "number" ? z.stufe : undefined; }
  return undefined;
}
