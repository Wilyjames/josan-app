// ============================================================
//  K-CORR-PREEX-A · 20.12.2026 — un bouton qui refuse dit pourquoi (S38, banc src/__tests__/audit-knopf-ohne-grund.test.js),
//  clé fix:knopf_grund_1220, livrée AUS.
//  `knopfGrund(gesperrt, text)` : AUS (clé absente, illisible, ≠ « an ») → undefined, l'attribut title n'est pas rendu (octet
//  identique). AN et bouton refusé → le motif, traduit par tt ; AN et bouton actif → undefined (pas d'infobulle).
//  Aucune lecture de données, aucune écriture. Fiche : docs/schalter/fix-knopf-grund-1220.md.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { tt } from "../i18n.js";

export const FIX_KNOPF_GRUND_1220 = "fix:knopf_grund_1220";
export const knopfGrundAn = () => { try { return schalterAn(FIX_KNOPF_GRUND_1220) === true; } catch { return false; } };
export const knopfGrund = (gesperrt, text) => (gesperrt && knopfGrundAn() ? tt(text) : undefined);
