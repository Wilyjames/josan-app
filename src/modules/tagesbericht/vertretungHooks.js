// ============================================================
//  TAGESBERICHT · D3 — LES HOOKS DE LA VERTRETUNG (TanStack Query, client de l'app nommé, comme hooks.js).
//  Fichier propre à D3 (hooks.js reste celui de la Stufe A) : les écrans montent ces hooks SEULEMENT
//  sous la clé tagesbericht:vertretung. Rien n'est jamais relu ni appelé clé AUS.
//    useMeineVertretung(von, bis) → { daten, laedt, fehler }
//    useVertretungsplan(von, bis) → { daten, laedt, fehler }
//    useVertretungSchreiben()     → { fensterSchreiben(args), kannNicht(args), laeuft }  — ne lèvent jamais
//  Une écriture acceptée (ou un 40001) relit tout ["tagesbericht", "vertretung"].
// ============================================================
import { useCallback } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { vertretungQuelle, istVertretungFehler } from "./vertretungQuelle.js";

export const VERTRETUNG_SCHLUESSEL = Object.freeze(["tagesbericht", "vertretung"]);
export const meineSchluessel = (von, bis) => ["tagesbericht", "vertretung", "meine", von || "", bis || ""];
export const planSchluessel = (von, bis) => ["tagesbericht", "vertretung", "plan", von || "", bis || ""];

function alsFehler(r) { return Object.assign(new Error(r.fehler), { fehler: r.fehler, code: r.code ?? null, nichtAngeschlossen: !!r.nichtAngeschlossen }); }
const lesen = (fn) => async () => { const r = await fn(); if (istVertretungFehler(r)) throw alsFehler(r); return r; };
const fehlerVon = (e) => (e ? { fehler: e.fehler || e.message || "Vertretung konnte nicht geladen werden.", code: e.code ?? null, ...(e.nichtAngeschlossen ? { nichtAngeschlossen: true } : {}) } : null);
const ergebnis = (q) => ({ daten: q.data || null, laedt: q.isLoading, fehler: fehlerVon(q.error) });

export function useMeineVertretung(von, bis) {
  return ergebnis(useQuery({
    queryKey: meineSchluessel(von, bis),
    queryFn: lesen(() => vertretungQuelle.meineLesen({ von, bis })),
    enabled: !!von && !!bis, retry: false,
  }, queryClient));
}

export function useVertretungsplan(von, bis) {
  return ergebnis(useQuery({
    queryKey: planSchluessel(von, bis),
    queryFn: lesen(() => vertretungQuelle.planLesen({ von, bis })),
    enabled: !!von && !!bis, retry: false,
  }, queryClient));
}

const neuLesen = () => queryClient.invalidateQueries({ queryKey: VERTRETUNG_SCHLUESSEL }).then(() => {}, (e) => console.warn("[tagesbericht] Vertretung", e));

export function useVertretungSchreiben() {
  const m = useMutation({
    mutationFn: ({ art, args }) => (art === "fenster" ? vertretungQuelle.fensterSchreiben(args) : vertretungQuelle.kannNicht(args)),
    onSuccess: (r) => { if (!istVertretungFehler(r) || r.code === "40001") neuLesen(); },
  }, queryClient);
  const { mutateAsync } = m;
  const fensterSchreiben = useCallback((args) => mutateAsync({ art: "fenster", args }).then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  const kannNicht = useCallback((args) => mutateAsync({ art: "kannNicht", args }).then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  return { fensterSchreiben, kannNicht, laeuft: m.isPending };
}
