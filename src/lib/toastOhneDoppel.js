// ============================================================
//  M3 · 10.12.2026 — UN MÊME MESSAGE NE S'EMPILE PLUS (clé ui:toast_ohne_doppel_1210).
//  Propriétaire, capture du 10.12 (Wochenplan) : « Der Plan ist noch nicht gespeichert … » quatorze fois, l'une sous
//  l'autre, jusqu'à couvrir l'écran (un clic « Plan senden » = un toast de 9 s, et chaque clic de plus en ajoutait un).
//  Sous la clé : un toast dont le texte ET le type sont déjà à l'écran n'est pas ajouté une seconde fois (le premier
//  reste, avec sa durée). AUS : la pile d'avant.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const TOAST_OHNE_DOPPEL_SCHALTER = "ui:toast_ohne_doppel_1210";
export function toastOhneDoppelAn() { try { return schalterAn(TOAST_OHNE_DOPPEL_SCHALTER) === true; } catch { return false; } }

/** La pile après l'ajout de `neu` ({ id, msg, type }) : inchangée si le même texte du même type y est déjà (clé AN). */
export function toastHinzu(liste, neu, an = toastOhneDoppelAn()) {
  const t = Array.isArray(liste) ? liste : [];
  if (an && typeof neu.msg === "string" && t.some((x) => x && x.type === neu.type && x.msg === neu.msg)) return t;
  return [...t, neu];
}
