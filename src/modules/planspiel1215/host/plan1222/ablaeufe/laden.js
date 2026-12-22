// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — LES DEUX LECTURES EN PLUS (tout le reste est déjà lu par host/quellen.js). LECTURE SEULE.
//   messung         messungRepository.lesen(30)   netz_messung — Leitung seulement (le serveur refuse les autres : null)
//   kettenDossiers  kettenRepository.liste()      state:ketten — les dossiers des 10 chaînes (code ≠ funktion_folge)
//  Chacune peut échouer seule : null = « nicht gelesen », jamais une liste vide.
// ============================================================
import { leseFehlerFuer } from "../../../../../lib/leseFehler.js";

export const LESER_ABLAEUFE = Object.freeze({
  messung: ({ leitung }) => (leitung ? import("../../../../tagesbericht/netzVorschlaege.js").then((m) => m.messungRepository.lesen(30)) : null),
  kettenDossiers: () => import("../../../../../lib/ketten/repository.js").then((m) => m.kettenRepository.liste()).then((l) => (leseFehlerFuer(["state:ketten"]) || !Array.isArray(l) ? null : l.filter((k) => k && k.kette !== "funktion_folge"))),
});
export async function ablaeufeQuellen({ leitung = false, leser = LESER_ABLAEUFE } = {}) {
  const n = Object.keys(leser);
  const w = await Promise.all(n.map((k) => Promise.resolve().then(() => leser[k]({ leitung })).then((r) => (r && !r.fehler ? r : null), () => null)));
  return Object.fromEntries(n.map((k, i) => [k, w[i]]));
}
