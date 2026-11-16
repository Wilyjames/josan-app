// ------------------------------------------------------------
//  LAUF 4 · ma-erreichbarkeit · D6 (06.11.2026 ; repris au 39 hors de src/lib) —
//  LE REFUS SE JOURNALISE. Un refus ne se disait qu'en toast : personne ne
//  savait que des Mitarbeiter butaient sur un geste. Une commande peut déclarer
//  `ablehnung(ctx, schritt, text)` (facultatif, hors SCHRITTE) qui rend l'entrée
//  de Verlauf du refus, aux étapes rechte, pruefen ET schreiben ; c'est elle qui
//  choisit sa charge utile (l'acteur, lui, est posé par le journal comme pour
//  toute entrée). Best-effort : une trace qui échoue ne change jamais le refus.
//  Sous l'interrupteur `mae:client` (AUS : rien n'est écrit, comme au 38).
// ------------------------------------------------------------
import { maeClientAn } from "../bestaetigung/maeClient.js";

export async function ablehnungProtokollieren(d, ctx, schritt, text, verlaufDienst) {
  if (!d || typeof d.ablehnung !== "function" || !maeClientAn()) return;
  try {
    const eintrag = await d.ablehnung(ctx, schritt, text);
    if (eintrag) await verlaufDienst.schreibe(eintrag);
  } catch (e) { console.warn("[befehl] refus non journalisé", ctx && ctx.befehl, e); }
}
