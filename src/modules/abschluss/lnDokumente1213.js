// ============================================================
//  Z1 · LOT N3 (13.12.2026) — la source des LN-documents pour la porte de clôture (abschluss/logic.js, HAUT 8).
//  Lit le cache de la Dokumentenablage (MÊME clé que l'écran LN et le Postfach : dokumenteListeAbfrage) ; cache vide →
//  lance la lecture (prefetch) et rend undefined : la porte compte comme hier jusqu'au prochain calcul.
//  N'agit que sous fix:abschluss_ln_dokumente_1213 (logic.js ne l'appelle pas sinon). Importé par abschluss/repository.js.
// ============================================================
import { queryClient } from "../../data/queryClient.js";
import { dokumenteListeAbfrage } from "../../lib/dokument/listenLeser.js";
import { abschlussDokumenteQuelleSetzen } from "./logic.js";

export function abschlussDokumenteAusCache() {
  const abfrage = dokumenteListeAbfrage();
  const d = queryClient.getQueryData(abfrage.queryKey);
  if (d === undefined) { try { queryClient.prefetchQuery(abfrage); } catch { /* lecture refusée : la porte compte comme hier */ } }
  return d;
}
abschlussDokumenteQuelleSetzen(abschlussDokumenteAusCache);
