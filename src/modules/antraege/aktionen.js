// ============================================================
//  EXT-09 · 28.10.2026 — die zwei optimistischen Gesten der sonstigen
//  Anträge (hooks.js#useSonstigeAntraege). Eigene Datei, damit hooks.js
//  zeilengleich bleibt (Link-Register, scripts/v10/lauf4/liens.mjs).
// ============================================================
import { queryClient } from "../../data/queryClient.js";
import { sonstigeAntraegeRepository } from "./repository.js";
import { betragZahl } from "./logic.js";

const LEER = { antraege: [], checkins: [] };
export const UEBERSICHT = ["sonstige_antraege", "uebersicht"];

// ============================================================
//  EXT-09 · 28.10.2026 — OPTIMISTISCH MIT RÜCKNAHME.
//  Stellen und Entscheiden zeigen ihr Ergebnis SOFORT im Cache der
//  Übersicht ; sagt die Tür nein, kehrt GENAU dieser Eintrag zurück (was
//  andere Gesten inzwischen gelegt haben, bleibt). Der Cache ist keine
//  Schreibung : die Geste bleibt ein einziger Ruf der Repository-Tür.
// ============================================================
function cacheErsetzen(qc, f) {
  const alt = qc.getQueryData(UEBERSICHT);
  if (!alt || !Array.isArray(alt.antraege)) return;
  qc.setQueryData(UEBERSICHT, { ...alt, antraege: f(alt.antraege) });
}
const imCache = (qc) => ((qc.getQueryData(UEBERSICHT) || LEER).antraege) || [];

export function sonstigeAktionen({ qc = queryClient, repo = sonstigeAntraegeRepository, refresh = async () => {} } = {}) {
  const antragStellen = async (a) => {
    const id = a && a.id;
    let vorlaeufig = null;
    if (id && !imCache(qc).some((x) => x && x.id === id)) {
      const jetztIso = new Date().toISOString();
      vorlaeufig = { createdAt: jetztIso, updatedAt: jetztIso, ...a, betrag: a.typ === "vorschuss" ? betragZahl(a.betrag) : null, status: (a.typ === "tausch" && a.zielMitarbeiterId) ? "kollege" : "beantragt", vorlaeufig: true };
      cacheErsetzen(qc, (l) => [...l, vorlaeufig]);
    }
    try { const r = await repo.antragStellen(a); await refresh(); return r; }
    catch (e) { if (vorlaeufig) cacheErsetzen(qc, (l) => l.filter((x) => !(x && x.id === id && x.vorlaeufig))); throw e; }
  };
  const antragBearbeiten = async (a) => {
    const vorher = imCache(qc).find((x) => x && a && x.id === a.id) || null;
    let vorlaeufig = null;
    if (vorher && a.status && a.status !== vorher.status) {
      vorlaeufig = { ...vorher, status: a.status };
      cacheErsetzen(qc, (l) => l.map((x) => (x && x.id === vorher.id ? vorlaeufig : x)));
    }
    try { const r = await repo.antragBearbeiten(a); await refresh(); return r; }
    catch (e) { if (vorlaeufig) cacheErsetzen(qc, (l) => l.map((x) => (x && x.id === vorher.id && x.status === vorlaeufig.status ? vorher : x))); throw e; }   // React Query kopiert (structural sharing) : die Identität zählt über id + Status
  };
  return { antragStellen, antragBearbeiten };
}
