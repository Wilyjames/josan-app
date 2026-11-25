// ============================================================
//  TAGESBERICHT · E4 · ZIELGESPRÄCH — LES HOOKS (25.11.2026). TanStack Query autour de zielgespraechRepository.js,
//  avec le client de l'app NOMMÉ (l'écran se rend aussi hors Provider, bancs), comme hooks.js.
//    useZielgespraeche(profil, { aktiv }) → { daten, laedt, fehler, neuLaden }     (soi : profil null ; leitung : une personne)
//    useZielgespraechUebersicht({ aktiv }) → { daten, laedt, fehler, neuLaden }    (leitung)
//    useZielgespraechSchreiben()           → { schreiben(op), laeuft }  — ne lève jamais : Gespraech ou { fehler, code } ;
//      acceptée (ou conflit de version : PT409 du serveur, KONFLIKT_CODE au client) → relecture des lectures E4 ET des lectures E (un Entwicklungsziel peut naître).
// ============================================================
import { useCallback } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { istFehler, KONFLIKT_CODE } from "./repository.js";
import { zielgespraechRepository } from "./zielgespraechRepository.js";

export const zgSchluessel = (profil) => ["tagesbericht", "zielgespraech", "lesen", profil || "ich"];
export const zgUebersichtSchluessel = () => ["tagesbericht", "zielgespraech", "uebersicht"];

function alsFehler(r) { return Object.assign(new Error(r.fehler), { fehler: r.fehler, code: r.code ?? null }); }
const lesenOderWerfen = (fn) => async () => { const r = await fn(); if (istFehler(r)) throw alsFehler(r); return r; };
const fehlerVon = (e) => (e ? { fehler: e.fehler || e.message || "Zielgespräche konnten nicht geladen werden.", code: e.code ?? null } : null);

export function zielgespraechNeuLaden(client = queryClient) {
  return Promise.all([
    client.invalidateQueries({ queryKey: ["tagesbericht", "zielgespraech"] }),
    client.invalidateQueries({ queryKey: ["tagesbericht", "ziele"] }),
  ]).then(() => {}, (e) => console.warn("[tagesbericht] Auffrischung", e));
}

export function useZielgespraeche(profil = null, { aktiv = true } = {}) {
  const q = useQuery({
    queryKey: zgSchluessel(profil),
    queryFn: lesenOderWerfen(() => zielgespraechRepository.lesen({ profil })),
    enabled: !!aktiv,
    retry: false,
  }, queryClient);
  return { daten: q.data || null, laedt: q.isLoading && !!aktiv, fehler: fehlerVon(q.error), neuLaden: () => q.refetch() };
}

export function useZielgespraechUebersicht({ aktiv = true } = {}) {
  const q = useQuery({
    queryKey: zgUebersichtSchluessel(),
    queryFn: lesenOderWerfen(() => zielgespraechRepository.uebersicht()),
    enabled: !!aktiv,
    retry: false,
  }, queryClient);
  return { daten: q.data || null, laedt: q.isLoading && !!aktiv, fehler: fehlerVon(q.error), neuLaden: () => q.refetch() };
}

export function useZielgespraechSchreiben() {
  const m = useMutation({
    mutationFn: (op) => zielgespraechRepository.schreiben(op),
    onSettled: (r) => (!istFehler(r) || r.code === KONFLIKT_CODE ? zielgespraechNeuLaden() : undefined),
  }, queryClient);
  const { mutateAsync } = m;
  const schreiben = useCallback((op) => mutateAsync(op).then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  return { schreiben, laeuft: m.isPending };
}
