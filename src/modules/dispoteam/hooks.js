// ============================================================
//  03.11.2026 · DISPO-TEAM — der Takt der Präsenz und ihre Lesung.
//  Der Schlag läuft NUR bei sichtbarer Seite (useSeiteSichtbar) ; Abschied
//  beim Abbau und bei `pagehide`. Die Lesung ist eine TanStack-Abfrage
//  (["dispoteam", "praesenz"]) : der Echtzeit-Abgleich relädt sie, sobald
//  ein Kollege schlägt (lib/echtzeitKarte.js), und alle 30 s ohnehin.
// ============================================================
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { useSeiteSichtbar } from "../../lib/waechterGate.js";
import { dispoPraesenzRepository } from "./repository.js";
import { praesenzLesen } from "./praesenzLesen.js";
import { PRAESENZ_TAKT_MS } from "./logic.js";

export const PRAESENZ_ABFRAGE = ["dispoteam", "praesenz"];

/** Die Präsenz lesen (alle Komponenten teilen dieselbe Abfrage). */
export function useDispoPraesenz() {
  const sichtbar = useSeiteSichtbar();
  const q = useQuery({
    queryKey: PRAESENZ_ABFRAGE,
    queryFn: () => praesenzLesen(),
    refetchInterval: sichtbar ? PRAESENZ_TAKT_MS : false,
    staleTime: 10000,
  });
  return q.data || {};
}

/** Der Takt : nur in der Dispo-Schale montiert, nur für eine Dispo-Sitzung. */
export function useDispoPraesenzTakt(ich) {
  const sichtbar = useSeiteSichtbar();
  const email = ich && ich.email ? String(ich.email).toLowerCase() : "";
  const name = (ich && ich.name) || "", drole = (ich && ich.drole) || "", kontoId = (ich && ich.kontoId) || "";
  useEffect(() => {
    if (!email || !sichtbar) return undefined;
    let lebt = true;
    const schlag = async () => {
      try {
        const r = await dispoPraesenzRepository.schlagen({ email, name, drole, kontoId });
        if (lebt && r && r.wert) queryClient.setQueryData(PRAESENZ_ABFRAGE, r.wert);
      } catch (e) { console.warn("[dispoteam] Präsenz", e); }   // best-effort : die Präsenz bricht nie einen Bildschirm
    };
    schlag();
    const t = setInterval(schlag, PRAESENZ_TAKT_MS);
    const weg = () => { dispoPraesenzRepository.verlassen().catch(() => {}); };
    if (typeof window !== "undefined") window.addEventListener("pagehide", weg);
    return () => { lebt = false; clearInterval(t);
      if (typeof window !== "undefined") window.removeEventListener("pagehide", weg); };
  }, [email, name, drole, kontoId, sichtbar]);
  // Abschied beim Abbau der Schale (Abmelden, Profilwechsel) — nicht beim
  // Verstecken des Tabs : dann läuft der Eintrag nach 90 s von selbst ab.
  useEffect(() => () => { if (email) dispoPraesenzRepository.verlassen().catch(() => {}); }, [email]);
}
