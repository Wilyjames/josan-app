// ============================================================
//  TAGESBERICHT · D5 — LES HOOKS DES FRISTEN (clé tagesbericht:fristen). Fichier à part de hooks.js (Stufe A) :
//  `an` faux (clé AUS, lecture d'un autre rapport) → AUCUNE requête, rien de rendu par l'appelant.
//  Mêmes règles que hooks.js : une lecture rend { daten, laedt, fehler, neuLaden } ; une écriture ne lève jamais
//  (la forme du serveur, ou { fehler, code }) et relit les Fristen après un accepté ou un conflit.
// ============================================================
import { useCallback } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { istFehler, KONFLIKT_CODE } from "./repository.js";
import { fristenRepository } from "./fristenRepository.js";

export const fristenSchluessel = (teil, ...rest) => ["tagesbericht", "fristen", teil, ...rest];

const alsFehler = (r) => Object.assign(new Error(r.fehler), { fehler: r.fehler, code: r.code ?? null, ohneNetz: !!r.ohneNetz });
const lesenOderWerfen = (fn) => async () => { const r = await fn(); if (istFehler(r)) throw alsFehler(r); return r; };
const fehlerVon = (e) => (e ? { fehler: e.fehler || e.message || "Fristen konnten nicht geladen werden.", code: e.code ?? null } : null);
const nochmal = (n, e) => !!(e && e.ohneNetz) && n < 2;

/** Relire tout ce que D5 montre. */
export function fristenNeuLaden(client = queryClient) {
  return client.invalidateQueries({ queryKey: ["tagesbericht", "fristen"] }).then(() => {}, (e) => console.warn("[tagesbericht] Auffrischung", e));
}

function useLesen(schluessel, fn, an) {
  const q = useQuery({ queryKey: schluessel, queryFn: lesenOderWerfen(fn), enabled: !!an, retry: nochmal }, queryClient);
  return { daten: an ? q.data || null : null, laedt: !!an && q.isLoading, fehler: an ? fehlerVon(q.error) : null, neuLaden: () => q.refetch() };
}

/** Mes échéances (soi). */
export const useMeineFristen = ({ an = true } = {}) => useLesen(fristenSchluessel("meine", an ? "an" : "aus"), () => fristenRepository.lesen(), an);
/** Les règles actives (leitung, Stamm). */
export const useFristRegeln = ({ an = true } = {}) => useLesen(fristenSchluessel("regeln", an ? "an" : "aus"), () => fristenRepository.regeln(), an);
/** La semaine de la leitung, par fonction. */
export const useFristenWoche = (von, { an = true } = {}) =>
  useLesen(fristenSchluessel("woche", von || "", an ? "an" : "aus"), () => fristenRepository.woche({ von }), an && !!von);

function useSchreiben(fn) {
  const m = useMutation({
    mutationFn: (args) => lesenOderWerfen(() => fn(args))(),
    onSuccess: () => fristenNeuLaden(),
    onError: (e) => (e && e.code === KONFLIKT_CODE ? fristenNeuLaden() : undefined),
  }, queryClient);
  const { mutateAsync } = m;
  const los = useCallback((args) => mutateAsync(args).then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  return { los, laeuft: m.isPending, fehler: fehlerVon(m.error) };
}

/** « Erledigt » / zurück. */
export function useFristErledigen() {
  const { los, laeuft, fehler } = useSchreiben((args) => fristenRepository.erledigen(args || {}));
  return { erledigen: los, laeuft, fehler };
}
/** Poser, changer, archiver une règle (leitung). */
export function useFristSchreiben() {
  const { los, laeuft, fehler } = useSchreiben((args) => fristenRepository.schreiben(args || {}));
  return { schreiben: los, laeuft, fehler };
}
