// ============================================================
//  26.10.2026 · ORDRE DE WILFRID — « surtout si tous les Kosten remontent ».
//  Les sources des seaux « ohne Baustelle » (firmenkosten.js) : absences
//  approuvées, Schulungen, Büro et ses Konditionen. Lues UNE fois, sous une
//  clé, par la Statistik ET le GF-Cockpit. Une lecture refusée au profil (Q15 :
//  le Statistiker n'a pas la paie) rend vide, jamais une erreur — ses seaux de
//  paie lui arrivent par l'agrégat déposé.
// ============================================================
import { useQuery } from "@tanstack/react-query";
import { sGet } from "../../lib/storage.js";
import { verwaltungRepository } from "../verwaltung/repository.js";
import { bueroRepository } from "../lohn/buero.js";

export const FIRMEN_QUELLEN_QK = ["statistik", "firmenkosten"];

export async function firmenQuellenLesen() {
  const [antraege, vw, buero, bueroKonfig] = await Promise.all([
    sGet("state:antraege", []).catch(() => []),
    verwaltungRepository.uebersicht().catch(() => ({})),
    bueroRepository.liste().catch(() => []),
    bueroRepository.konfigListe().catch(() => ({})),
  ]);
  return { antraege: antraege || [], schulungen: (vw && vw.schulungen) || [], buero: buero || [], bueroKonfig: bueroKonfig || {} };
}

export function useFirmenQuellen() {
  return useQuery({ meta: { lesefehler: "Firmenkosten" }, queryKey: FIRMEN_QUELLEN_QK, queryFn: firmenQuellenLesen });   // K1-FEHLERTEXTE-2 (G6) : Hilfsdaten → Lesefehler-Kanal
}
