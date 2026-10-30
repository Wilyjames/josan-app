// ============================================================
//  K4-QUELLE-NOTATION · 30.10.2026 (Meldung Nr. 13) — LESEN FOLGT DEM RECHT,
//  UND EINE VERWEIGERUNG IST KEINE « QUELLE FEHLT ».
//
//  MESSUNG. Der Material-Manager sah « Quelle fehlt: state:notation ». Kette :
//  PlanEdit (legacy/App.jsx, `useNotation()`) → notationRepository.uebersicht
//  → sGet("state:notation") → die Zeile ist per RLS verborgen (ohne
//  notation.daten_lesen) → supabase.js liest die Dispo-Projektion
//  (app_state_eigen_lesen, 20261029180500) → die Projektion ist leer, weil
//  ihre « ohne »-Regeln alles entfernt haben, was Daten trug → `quelle_fehlt`
//  (kvEigen.js) → Band in OfflineLeiste. Die Leere war eine Folge des
//  RECHTS, kein Lesefehler.
//
//  DIE REGEL (aus den vorhandenen Rechten, nie aus einer Rollenliste) :
//   · Ein Schlüssel `state:<name>`, dessen Ganz-Lesen am Recht
//     `<name>.daten_lesen` hängt (app_state_lesematrix, 20261027040150 ;
//     heute notation, fuhrpark, verwaltung), gilt als lesbar, wenn eine der
//     Rollen des Kontos (drole ∪ droles, wie der Server) dieses Recht in
//     role_permissions trägt.
//   · `false` nur, wenn die Rechtetabelle gelesen ist UND das Recht kennt UND
//     keine Rolle des Kontos es trägt. Sonst `null` (unbekannt) : der Leser
//     fragt wie bisher, der Server urteilt.
//   · Ein Leser, dessen Schlüssel `false` ergibt, fragt NICHT (useQuery
//     `enabled`) ; ein « Quelle fehlt » für einen solchen Schlüssel ist eine
//     Verweigerung und wird nicht gezeigt. Wer das Recht trägt und trotzdem
//     eine leere Projektion bekommt, sieht das Band weiter : DAS ist ein
//     echter Lesefehler (die Zeile hätte kommen müssen).
//  Bank : src/__tests__/k4/quelle-fehlt-recht.test.jsx
// ============================================================
import { useEffect, useState } from "react";
import { liveRollen, rechteAbonnieren } from "./rechteSpeicher.js";
import { verlaufAkteur, aufAkteur } from "./verlauf.js";

/** Das Recht, an dem das GANZE Lesen eines Schlüssels hängt — oder null. */
export function kvLeseRechtName(key) {
  const m = /^state:([a-z][a-z0-9_]*)$/.exec(String(key || "").replace(/^demo:/, ""));
  return m ? m[1] + ".daten_lesen" : null;
}

/** Die Rollen eines Akteurs (drole ∪ droles), ohne Doppel. */
export const akteurRollen = (a) => (a ? [...new Set([a.drole, ...(Array.isArray(a.droles) ? a.droles : [])].filter(Boolean).map(String))] : []);

/** true : das Konto trägt das Recht ; false : die Tabelle sagt nein ; null : unbekannt. */
export function kvGanzLesbar(key, rollen = akteurRollen(verlaufAkteur())) {
  const recht = kvLeseRechtName(key);
  const r = Array.isArray(rollen) ? rollen.filter(Boolean).map(String) : [];
  if (!recht || !r.length) return null;
  const live = liveRollen(recht);
  if (!live) return null;
  return r.some((d) => live.includes(d));
}

/** Darf ein Leser diesen Schlüssel anfragen ? Nur ein gewusstes Nein sperrt. */
export const kvLesenErlaubt = (key, rollen) => kvGanzLesbar(key, rollen) !== false;

/** Die « Quelle fehlt »-Schlüssel, die das Band zeigen darf : ohne die, deren
 *  Recht dem Konto fehlt (Verweigerung, kein Lesefehler). */
export const quelleFehltSichtbar = (liste, rollen) => (Array.isArray(liste) ? liste : []).filter((k) => kvGanzLesbar(k, rollen) !== false);

/** Ein Zähler, der bei jedem Wechsel der Rechte oder des Akteurs springt. */
export function useRechteStand() {
  const [stand, setStand] = useState(0);
  useEffect(() => {
    const neu = () => setStand((n) => n + 1);
    const ab1 = rechteAbonnieren(neu); const ab2 = aufAkteur(neu);
    return () => { ab1(); ab2(); };
  }, []);
  return stand;
}

/** Hook : `kvLesenErlaubt` für das angemeldete Konto, neu bewertet, sobald
 *  die Rechte gelesen sind oder der Akteur wechselt. */
export function useKvLesenErlaubt(key) {
  useRechteStand();
  return kvLesenErlaubt(key);
}
