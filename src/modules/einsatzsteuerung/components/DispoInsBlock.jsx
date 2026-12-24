// A1 · 24.12.2026 — seite:ein_block_1224, au bureau : les panneaux de la Dispo (DispoFalten.jsx) dans le bloc unique du bas, une ligne fermée chacun.
// Pas « Plan senden », ni un mode en cours (`offen`) ; au téléphone, leur rangée reste. AUS : `children`, tel quel.
import { DISPO_FALTEN } from "../../../lib/planung/dispoReihenfolge.js";
import { InsBlock } from "../../gemeinsam/ImBlock.jsx";

const HINEIN = new Set(["kosten", "frage", "qualitaet", "matrix", "saat", "reihenfolge", "fahrten", "optimierbar", "unterkunft", "planist", "zwilling"]);

export default function DispoInsBlock({ k, titel, zahl = null, telefon = false, offen = false, children }) {
  if (telefon || offen || !HINEIN.has(k)) return children;
  return <InsBlock id={`plan.${k}.${titel}`} titel={titel} zahl={k === "kosten" ? null : zahl} rang={DISPO_FALTEN.indexOf(k)}>{children}</InsBlock>;   // Kosten : aucun montant sur la ligne
}
