// ============================================================
//  V2 · OHNE KOPIE · schalter.js (C2-SANS-KOPIE, I159, compte 2, 19.12.2026) — règle C1 : clé
//  concept:v2_echte_daten_1217 AN → un écran V2 ne montre JAMAIS la Kopie (données de démonstration) : il lit le réel ou
//  dit « nicht gelesen ». Clé fix:v2_sans_kopie_1219, livrée AUS (absente, illisible, toute valeur ≠ « an ») : rien ne
//  change, à l'octet. Les deux clés sont nécessaires (echte_daten AUS : la Kopie EST l'écran, avec son bandeau).
//  Fiche : docs/schalter/fix-v2-sans-kopie-1219.md. Lecteur pur de la carte (lib/schalterKarte.js).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { v2EchteDatenAn } from "../../anschluss/schalter.js";

export const V2_SANS_KOPIE = "fix:v2_sans_kopie_1219";
export const sansKopieSchalterAn = () => { try { return schalterAn(V2_SANS_KOPIE) === true; } catch { return false; } };
/** Les deux clés AN : la Kopie ne s'affiche plus nulle part où ce lecteur est consulté. */
export const ohneKopieAn = () => sansKopieSchalterAn() && v2EchteDatenAn();
