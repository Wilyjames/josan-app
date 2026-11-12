// ============================================================
//  26.10.2026 · ORDRE DE LE PROPRIÉTAIRE — « surtout si tous les Kosten remontent ».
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
import { AZK_KORREKTUR_KEY } from "../lohn/azk.js";
import { AZK_EINSTELLUNGEN_KEY } from "../lohn/azkEinstellungenRegel.js";

export const FIRMEN_QUELLEN_QK = ["statistik", "firmenkosten"];

export async function firmenQuellenLesen() {
  const [antraege, vw, buero, bueroKonfig, merk, azkKorrekturen, azkEinstellungen, sonder] = await Promise.all([
    sGet("state:antraege", []).catch(() => []),
    verwaltungRepository.uebersicht().catch(() => ({})),
    bueroRepository.liste().catch(() => []),
    bueroRepository.konfigListe().catch(() => ({})),
    // 31.10.2026 · B-13 Folge (r363.6) : die AZK-Kette (Hand-Vormonat, Korrekturzeilen, AZK-Einstellungen)
    // — dieselben Schlüssel wie Lohn-Monat (useAzkAuszahlung.js), für den Seau „azk“ (firmenkosten.js).
    sGet("state:nachweis", {}).catch(() => ({})),
    sGet(AZK_KORREKTUR_KEY, []).catch(() => []),
    sGet(AZK_EINSTELLUNGEN_KEY, []).catch(() => []), sGet("state:lohnsonderfall", null).catch(() => null),   // mod-statistik 2 (11.11.2026) : la carte des Sonderfälle de la paie (lohn/sonderfall.js, même clé) — sans elle, le plancher 8 h de la Statistik payait des jours que le Lohn-Monat exempte
  ]);
  return { ...(sonder && typeof sonder === "object" && !Array.isArray(sonder) ? { sonderfaelle: sonder } : {}), antraege: antraege || [], schulungen: (vw && vw.schulungen) || [], buero: buero || [], bueroKonfig: bueroKonfig || {},
    azk: { merk: merk || {}, azkKorrekturen: Array.isArray(azkKorrekturen) ? azkKorrekturen : [], azkEinstellungen: Array.isArray(azkEinstellungen) ? azkEinstellungen : [] } };
}

export function useFirmenQuellen() {
  return useQuery({ queryKey: FIRMEN_QUELLEN_QK, queryFn: firmenQuellenLesen });
}
