// ============================================================
//  LOHN 18.11.2026 · ticket ma_id — UNE ENTRÉE DE state:zeitbefunde PORTE LE maId DE SA CELLULE.
//  INTERRUPTEUR : `read_from["lohn:zb_ma_id_1118"] = "an"` (le même que le serveur, 20261118150300).
//  AUS (défaut, carte illisible comprise) = aujourd'hui : l'entrée garde le maId qu'on lui donne (souvent null).
//  EIN : à l'écriture (zusatzSchreiben), une entrée SANS maId reçoit celui de la personne EFFECTIVE de sa cellule
//  (effektiveZelle : abgerechnet avant gemeldet — la règle d'istMaId.js), SI le nom de la cellule est celui de
//  l'entrée. Cellule introuvable, sans maId, ou autre nom : rien n'est posé (le doute n'invente pas de lien).
//  Un maId déjà posé n'est jamais remplacé. Jamais par SQL : seule l'écriture de l'app le pose.
//  Fiche : docs/schalter/lohn-zb-ma-id-1118.md
// ============================================================
import { sGet } from "../../lib/storage.js";
import { effektiveZelle } from "../../lib/woche.js";
import { clean, namensSchluessel } from "../../lib/format.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { istZelle, wocheEntpackt } from "./istMaId.js";

export const ZB_MA_ID_SCHALTER = "lohn:zb_ma_id_1118";
const forciert = new Map();
/** AUS par défaut ; une carte illisible vaut AUS. */
export function zbMaIdAn() {
  if (forciert.has(ZB_MA_ID_SCHALTER)) return forciert.get(ZB_MA_ID_SCHALTER);
  try { return schalterAn(ZB_MA_ID_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force, `null` rend la main à la carte. */
export function zbMaIdSetzen(an) { if (an == null) forciert.delete(ZB_MA_ID_SCHALTER); else forciert.set(ZB_MA_ID_SCHALTER, !!an); }

/** Règle pure : le maId à poser sur `eintrag` d'après la semaine, ou "" (rien à poser). */
export function zbMaIdAusZelle(eintrag, week) {
  const p = eintrag && eintrag.person;
  if (!p || typeof p !== "object" || clean(p.maId) || !eintrag.ort) return "";
  const pd = istZelle(week, eintrag.ort);
  if (!pd) return "";
  const eff = effektiveZelle(pd);
  const id = clean(eff.maId);
  if (!id || !clean(p.name) || namensSchluessel(eff.name) !== namensSchluessel(p.name)) return "";
  return id;
}

/** L'entrée telle qu'elle s'écrit : sous EIN, avec le maId de sa cellule s'il manque. Rend `eintrag` tel quel sinon.
 *  `fremd` (19.11.2026, compatibilité 150400) : l'entrée EXISTANTE d'un AUTRE écrite par une session MA (le Sakra) —
 *  le serveur y refuse tout changement de person.maId (lohn:zb_fremd_schreiben_1118) : on n'y pose rien. */
export async function zbMaIdFuellen(eintrag, { fremd = false } = {}) {
  if (!eintrag || !zbMaIdAn() || fremd) return eintrag;
  const tag = clean(eintrag.ort && eintrag.ort.weekTag);
  if (!tag || !eintrag.person || clean(eintrag.person.maId)) return eintrag;
  let week = null;
  try { week = wocheEntpackt(await sGet("plan:week:" + tag, null)); } catch { week = null; }
  const id = zbMaIdAusZelle(eintrag, week);
  return id ? { ...eintrag, person: { ...eintrag.person, maId: id } } : eintrag;
}
