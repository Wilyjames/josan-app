// ============================================================
//  Z1 · ligne 202 (13.12.2026) — Notation (ch. 6) : « Objektive Punkte aus den erfassten Fakten vorgeschlagen. »
//  Le comportement est celui de Q2 6.V4 (q2/notationFakten.js + q2/NotationFakten.jsx : Tankbeleg manquant depuis ≥ 7 j,
//  Nachweis échu non renouvelé ; des PROPOSITIONS, la décision reste humaine ; jamais un montant, jamais un type médical).
//  Ici, il vit aussi sous la clé des comportements (zwilling:modul_verhalten_1213) : rendu SEULEMENT si la clé q2 ne le
//  rend pas déjà (jamais deux fois). Les deux clés éteintes : null, rien n'est lu.
// ============================================================
import { modulVerhaltenAn } from "./schalter.js";
import { q2An } from "../q2/schalter.js";
import NotationFakten from "../q2/NotationFakten.jsx";

export function notationZwillingSichtbar() {
  return modulVerhaltenAn() && !q2An();
}

export default function NotationZwilling(props) {
  if (!notationZwillingSichtbar()) return null;
  return <NotationFakten {...props} />;
}
