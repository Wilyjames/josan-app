// ============================================================
//  C3 · mission n°100 (K-TOUT-1a, 20.12.2026) — les 6 boutons qui refusaient encore sans dire pourquoi (S38, banc
//  src/__tests__/audit-knopf-ohne-grund.test.js, rouge sur ef68217194 ; fix:knopf_grund_1220 en a traité 5, le train 7).
//  Clé fix:knopf_grund_rest_1220, livrée AUS : `knopfGrundRest(gesperrt, text)` → AUS (clé absente, illisible, ≠ « an ») :
//  undefined, l'attribut title n'est pas rendu (octet identique). AN et bouton refusé → le motif (tt) ; AN et bouton actif →
//  undefined. Même forme que lib/fixKnopfGrund1220.js. Aucune lecture de données, aucune écriture.
//  Fiche : docs/schalter/fix-knopf-grund-rest-1220.md.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { tt } from "../i18n.js";

export const FIX_KNOPF_GRUND_REST_1220 = "fix:knopf_grund_rest_1220";
export const knopfGrundRestAn = () => { try { return schalterAn(FIX_KNOPF_GRUND_REST_1220) === true; } catch { return false; } };
export const knopfGrundRest = (gesperrt, text) => (gesperrt && knopfGrundRestAn() ? tt(text) : undefined);
