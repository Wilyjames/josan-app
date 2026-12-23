// ============================================================
//  31.10.2026 · B-13 Folge (r363.6) — EINE QUELLE FÜR DAS AZK-GELD DES
//  LOHN-SCHIRMS : Lohn-Monat (und sein DATEV) und Lohn › Büro lesen diesen
//  Hook. Dieselben Abfragen (gleiche Schlüssel, ein Cache), derselbe Bauer
//  (`azkAuszahlungBauer`), dieselbe Sperre für den Export
//  (`azkDatevSperre` : lädt / Ladefehler).
//  `kategorienJeMaFuer` : die Kategorien je Monat (Lohn-Monat :
//  `kategorienJeMaBauer` ; Büro : `azkKategorienJeMaBauer`, dieselbe Karte).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { sGet } from "../../lib/storage.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { AZK_KORREKTUR_KEY } from "./azk.js";
import { AZK_EINSTELLUNGEN_KEY } from "./azkEinstellungenRegel.js";
import { azkAuszahlungBauer, azkKategorienJeMaBauer } from "./azkAuszahlungMonat.js"; import { azkPlatz } from "./lohnGeteilt1223.js";
import { verwaltungRepository } from "../verwaltung/repository.js";
import { azkAuszahlungEinstellungen, azkDatevSperre } from "./azkAuszahlungRegel.js";

export const AZK_EINSTELLUNGEN_QK = ["nachweis", "azk-einstellungen"];
export const AZK_AUSZAHLUNG_KETTE_QK = ["nachweis", "azk-auszahlung-kette"];

// S3 (c-lohn1, 11.11.2026) : `sGet` ne lève jamais (repli / miroir) — la branche « Ladefehler → DATEV
// gesperrt » de `azkDatevSperre` était donc inatteignable : un AZK-Geld calculé sur une source TOMBÉE
// partait au DATEV. Sous l'interrupteur (AUS : rien ne change), une lecture tombée fait échouer la requête.
export const AZK_LESEFEHLER_SPERRE_SCHALTER = "lohn:azk_lesefehler_sperre";
async function sperreAn() {
  try {
    const { schalterAn } = await import("../../data/backendFlag.js");
    return schalterAn(AZK_LESEFEHLER_SPERRE_SCHALTER) === true;
  } catch { return false; }
}
async function gelesenOderFehler(keys) {
  if (!(await sperreAn())) return;
  const f = leseFehlerFuer(keys);
  if (f) throw new Error(`Quelle nicht lesbar: ${f.key}`);
}

export async function azkAuszahlungKetteLesen() {
  const [merk, azkKorrekturen] = await Promise.all([sGet("state:nachweis", {}), sGet(AZK_KORREKTUR_KEY, [])]);
  await gelesenOderFehler(["state:nachweis", AZK_KORREKTUR_KEY]);
  return { merk, azkKorrekturen };
}

export async function azkEinstellungenLesen() {
  const v = await sGet(AZK_EINSTELLUNGEN_KEY, []);
  await gelesenOderFehler([AZK_EINSTELLUNGEN_KEY]);
  return v;
}

export function useAzkAuszahlung({ sd, einsaetze, kategorienJeMaFuer, ist, befund = null }) {
  const einstQ = useQuery({ queryKey: AZK_EINSTELLUNGEN_QK, queryFn: azkEinstellungenLesen });
  const abbauBezahlt = azkAuszahlungEinstellungen(sd).abbauBezahlt;
  const ketteQ = useQuery({ queryKey: AZK_AUSZAHLUNG_KETTE_QK, enabled: abbauBezahlt, queryFn: azkAuszahlungKetteLesen });
  const fuer = useMemo(() => azkPlatz([sd, einsaetze, kategorienJeMaFuer, ist, befund, einstQ.data, ketteQ.data], () => azkAuszahlungBauer({ sd, einsaetze, kategorienJeMaFuer, ist, befund,
    azkEinstellungen: einstQ.data || [], merk: (ketteQ.data && ketteQ.data.merk) || {},
    azkKorrekturen: (ketteQ.data && ketteQ.data.azkKorrekturen) || [] })),
  [sd, einsaetze, kategorienJeMaFuer, ist, befund, einstQ.data, ketteQ.data]);
  const sperre = azkDatevSperre(abbauBezahlt, [ketteQ, einstQ]);
  return { einstQ, ketteQ, abbauBezahlt, fuer, sperre };
}

/** Lohn › Büro : dieselben Lesungen wie Lohn-Monat (Schlüssel von
 *  `Q_ANTRAEGE` / `Q_VERWALTUNG`, LohnBereich.jsx — ein Cache), dieselbe
 *  Kategorien-Karte, derselbe Hook. Die Zahl je Mitarbeiter ist die, die
 *  Lohn-Monat in `A.azkAuszahlung` setzt und DATEV als 1007 schreibt. */
export function useAzkAuszahlungBuero({ sd, einsaetze, ist, befund = null }) {
  const antraegeQ = useQuery({ queryKey: ["antraege", "lohn"], queryFn: () => sGet("state:antraege", []) });
  const vwQ = useQuery({ queryKey: ["verwaltung", "uebersicht"], queryFn: () => verwaltungRepository.uebersicht() });
  const kategorienJeMaFuer = useMemo(() => azkKategorienJeMaBauer({ antraege: antraegeQ.data,
    schulungen: (vwQ.data && vwQ.data.schulungen) || [], sd, einsaetze, ist, befund }), [antraegeQ.data, vwQ.data, sd, einsaetze, ist, befund]);
  return { ...useAzkAuszahlung({ sd, einsaetze, kategorienJeMaFuer, ist, befund }), kategorienJeMaFuer };   // paie A3 : la carte des catégories payées sort avec le AZK-Geld — le récapitulatif Büro calcule le Brutto de chantier COMME le Lohn-Monat
}
