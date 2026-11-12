// ============================================================
//  11.11.2026 · REVUE dispoteam (P067-3) — LE chiffre « Postfach » d'un profil, d'une seule source.
//  La pastille « Postfach » du rail Team (KommTeam.jsx) et tout autre écran qui veut dire « Nachrichten
//  non lues » (la Lage d'App.jsx:4335, startTag) lisent le MÊME compte : les fils d'Abteilung de CE profil
//  (useAbteilungPosteingang : mêmes sources, mêmes droits), non archivés, avec au moins un message non lu.
//  Aucun droit élargi : le compte ne voit que ce que la pastille voyait déjà.
// ============================================================
import { useAbteilungPosteingang } from "../../chat/hooks.js";

/** Le compte, sur une liste de fils déjà lue. */
export const postfachUngelesenZahl = (faeden) => (Array.isArray(faeden) ? faeden : []).filter((f) => f && !f.archiviert && Number(f.ungelesen) > 0).length;

/** P067-3 / P057-1 (t-dispoteam, train 33) : le même compte sous le nom attendu par KommTeam. */
export const postfachUngelesen = postfachUngelesenZahl;

/** Le compte d'un profil (hook) : drole + id de lecture, comme KommTeam. */
export function usePostfachUngelesen(drole, lesId) {
  return postfachUngelesenZahl(useAbteilungPosteingang(drole, lesId));
}
