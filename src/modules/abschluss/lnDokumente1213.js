// ============================================================
//  Z1 · LOT N3 (13.12.2026) — la source des LN-documents pour la porte de clôture (abschluss/logic.js, HAUT 8).
//  Lit le cache de la Dokumentenablage (MÊME clé que l'écran LN et le Postfach : dokumenteListeAbfrage) ; cache vide →
//  lance la lecture (prefetch) et rend undefined : la porte compte comme hier jusqu'au prochain calcul.
//  N'agit que sous fix:abschluss_ln_dokumente_1213 (logic.js ne l'appelle pas sinon). Importé par abschluss/repository.js.
//  Le cache et le lecteur de la liste sont chargés PARESSEUSEMENT (import dynamique) : la porte de clôture n'ajoute
//  aucun module (stockage, client) au graphe de ceux qui l'importent ; tant qu'ils ne sont pas chargés : undefined.
// ============================================================
import { abschlussDokumenteQuelleSetzen } from "./logic.js";

let leser = null;
Promise.all([import("../../data/queryClient.js"), import("../../lib/dokument/listenLeser.js")])
  .then(([qc, ll]) => { leser = { queryClient: qc.queryClient, abfrage: ll.dokumenteListeAbfrage }; })
  .catch(() => { leser = null; });

export function abschlussDokumenteAusCache() {
  if (!leser) return undefined;
  const abfrage = leser.abfrage();
  const d = leser.queryClient.getQueryData(abfrage.queryKey);
  if (d === undefined) { try { leser.queryClient.prefetchQuery(abfrage).catch(() => {}); } catch { /* lecture refusée : la porte compte comme hier */ } }
  return d;
}
abschlussDokumenteQuelleSetzen(abschlussDokumenteAusCache);
