// ============================================================
//  08.11.2026 · MA-DESIGN (A 05:12Z) — L'EMPLACEMENT D'ACTION À DROITE DU TITRE de l'en-tête palette.
//  L'en-tête (MaKopfTor) pose la place (`KopfSlotPlatz`) ; un écran y met SON geste par `<MaKopfSlot>…</MaKopfSlot>`
//  (Team : « Anträge & Belege », team.png). Sans en-tête palette (repli ma.kopf=alt), rien n'est rendu ici :
//  l'écran garde alors son bouton à sa place d'avant (`ersatz`).
// ============================================================
import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

let platz = null;
const hoerer = new Set();
const melden = () => hoerer.forEach((f) => f());
const abo = (f) => { hoerer.add(f); return () => hoerer.delete(f); };
const lesen = () => platz;

/** Posée par l'en-tête : la place vide, à droite du titre. */
export function KopfSlotPlatz() {
  return <span className="mx-kopf-slot" data-anker="ma-kopf-slot" ref={(el) => { if (el !== platz) { platz = el; melden(); } }} />;
}

/** Mis par l'écran : son geste dans la place de l'en-tête ; sans place, `ersatz` (le bouton d'avant) ou rien. */
export default function MaKopfSlot({ children = null, ersatz = null }) {
  const ziel = useSyncExternalStore(abo, lesen, () => null);
  return ziel ? createPortal(children, ziel) : ersatz;
}
