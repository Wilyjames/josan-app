// 25.12.2026 (ZWILLING-SMART-4) — SIND DIE BESTÄTIGUNGEN DIESER WOCHE GELESEN? Ein Auftrag, der mit seinem Ja in den Plan kommt, wartet darauf.
//  Gesehen in der gebauten App : Wily sprang in eine neue Woche und trug den Ersatz ein, bevor state:conf2 da war. Der Schutz « Bestätigte Schicht ändern? » (planung:bestaetigte_schicht_schutz_1119)
//  hielt die Schicht für unbestätigt : keine Frage, keine Nachricht an die Person. Derselbe Schlüssel wie useBestaetigung(week) : eine Lesung für beide.
import { useEffect, useState } from "react";
import { queryClient } from "../../../data/queryClient.js";
import { bestaetigungRepository } from "../../bestaetigung/repository.js";
import { antwortenUngelesen } from "../../../lib/antwortenUngelesen.js";

const LESEN = (t) => queryClient.ensureQueryData({ queryKey: ["bestaetigung", t], queryFn: () => bestaetigungRepository.list(t) });
/** Liest die Bestätigungen der Woche ; « fehlt », wenn der Speicher nicht antwortet oder nur einen alten Stand gibt. */
export async function zusagenLesen(tag, { lesen = LESEN, ungelesen = antwortenUngelesen } = {}) {
  try { await lesen(tag); return ungelesen() ? "fehlt" : "da"; } catch (e) { console.warn("[planung] bestaetigungen", e); return "fehlt"; }
}
/** Der Stand gilt nur für seine Woche ; ohne Auftrag wartet niemand. */
export const zusagenWort = (noetig, tag, stand) => !noetig ? "da" : stand && stand.tag === tag ? stand.wort : "laedt";

/** @returns {"laedt" | "da" | "fehlt"} */
export function useZusagenDa(noetig, tag) {
  const [stand, setStand] = useState(null);
  useEffect(() => {
    if (!noetig || !tag) return undefined; let weg = false, uhr = 0;
    zusagenLesen(tag).then((wort) => { if (!weg) uhr = setTimeout(() => setStand({ tag, wort }), 80); });   // der Plan zeichnet sich zuerst mit den Antworten neu, dann geht der Auftrag weiter
    return () => { weg = true; clearTimeout(uhr); };
  }, [noetig, tag]);
  return zusagenWort(noetig, tag, stand);
}
