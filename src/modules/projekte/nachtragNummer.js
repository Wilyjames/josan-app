// ============================================================
//  11.11.2026 · LOT G 3 — LE NUMÉRO D'UN NACHTRAG NEUF EST DEMANDÉ AU SERVEUR.
//  Avant : `naechsteNachtragNr` = nombre de Nachträge du projet + 1 — deux
//  appareils posent « N-003 » sur le même projet. Le calcul local reste le
//  REPLI (interrupteur AUS, fonction absente, hors ligne), à l'octet. Le
//  plancher envoyé est le plus haut numéro VU sur le projet (compte ou
//  suffixe N-…) : le serveur (nummer_ziehen, 20261111107000) ne rend jamais
//  un numéro déjà porté, et rien d'existant n'est renuméroté.
//  Banc : src/__tests__/lot-g-1111/server-nummer.test.js
// ============================================================
import { naechsteNachtragNr } from "./logic.js";
import { nummerZiehen } from "../../lib/serverNummer.js";

const NR_RE = /^N-(\d{1,7})$/;
const BEREICH_RE = /^[A-Za-z0-9_.:-]{1,80}$/;

/** Le plus haut numéro que ce client voit sur le projet. */
export function nachtragBoden(nachtraege, projektId) {
  const eigene = (nachtraege || []).filter((x) => x && x.projektId === projektId);
  return Math.max(eigene.length, ...eigene.map((x) => { const m = NR_RE.exec(String(x.nr || "")); return m ? Number(m[1]) : 0; }));
}

/** Une demande par geste (le rejeu de la mutation par la file la réutilise). */
export const nachtragAnfrage = () => ((typeof crypto !== "undefined" && crypto.randomUUID)
  ? crypto.randomUUID() : "n-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 12));

export async function nachtragNrVergeben(nachtraege, projektId, anfrage) {
  const lokal = naechsteNachtragNr(nachtraege, projektId);
  const bereich = String(projektId || "");
  if (!BEREICH_RE.test(bereich)) return lokal;   // un identifiant de projet hors forme : le serveur le refuserait, on ne demande pas
  const n = await nummerZiehen({ domaene: "nachtrag", bereich, boden: nachtragBoden(nachtraege, projektId), anfrage });
  return n ? "N-" + String(n).padStart(3, "0") : lokal;
}
