// ============================================================
//  C2-NICHT-GELESEN P8a (22.12.2026, compte 2) — clé fix:audit_kennzahlen_quellen_1221 (AUS par défaut).
//  Constat (NICHT-GELESEN-1221.md n° 57 à 62) : sous l'Audit-Mappe, « Lebendiges Unternehmen — Kennzahlen » dit « Nicht gemessen —
//  Quelle nicht gelesen » pour six indicateurs sur sept. Deux d'entre eux ont une source dans l'app :
//    · « Rückgaben, Pflichten und Kontrollen in Verzug » : les Maßnahmen à échéance du registre des Nichtkonformitäten, par le
//      lecteur de la QM-Übersicht (audit/parcours.js `kennzahlenQuellen`) — même règle, même registre (déjà lu ici). L'écran dit
//      que seules les Maßnahmen sont comptées ;
//    · « Vorschläge: angenommen, geändert, vertagt, abgelehnt » : les reports et les refus motivés de la file de décisions
//      (Koordination, `entscheidungAufschuebe`, non retirés). « angenommen » et « geändert » ne sont enregistrés nulle part :
//      l'écran le dit (« keine Quelle »), jamais 0.
//  Les quatre autres restent « nicht gemessen ». Une lecture refusée, en échec ou en cours : « nicht gemessen », jamais 0.
//  Clé AUS : rien n'est lu de plus, l'écran d'hier à l'octet. Aucune écriture.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { schalterAn } from "../../lib/schalterKarte.js";
import { KEINE_QUELLE } from "../../lib/keineQuelle1221.js";
import { useAbweichungenWelt } from "../audit/hooks.js";
import { kennzahlenQuellen } from "../audit/parcours.js";
import { koordinationRepository } from "../koordination/repository.js";
import { kennzahlenSeite, nkFuerKennzahlen } from "./logik.js";

export const AUDIT_KENNZAHLEN_QUELLEN = "fix:audit_kennzahlen_quellen_1221";
export const quellenAn = () => { try { return schalterAn(AUDIT_KENNZAHLEN_QUELLEN) === true; } catch { return false; } };

const STAND = new Set(["vertagt", "abgelehnt"]);
/** Les reports et refus de la file → la forme du moteur. Non lu → null. PUR. */
export function vorschlaegeAus(uebersicht) {
  if (!uebersicht || uebersicht.leseFehler || !Array.isArray(uebersicht.entscheidungAufschuebe)) return null;
  return uebersicht.entscheidungAufschuebe.filter((a) => a && !a.zurueckgezogen && STAND.has(a.art)).map((a) => ({ id: a.id, stand: a.art, grund: a.grund || null }));
}

/** La page avec ses sources (pure). `nks`, `uebersicht` : null = non lu. */
export function seiteMitQuellen({ nks = null, uebersicht = null, schreibrechte = null, jetzt = null } = {}) {
  const quellen = {};
  const n = nkFuerKennzahlen(nks);
  if (n) { quellen.nichtkonformitaeten = n; quellen.rueckstaende = kennzahlenQuellen({ nks }).rueckstaende; }
  const v = vorschlaegeAus(uebersicht);
  if (v) quellen.vorschlaege = v;
  const seite = kennzahlenSeite({ quellen, matrixRoh: null, schreibrechte, jetzt });
  const zahl = (s) => v.filter((x) => x.stand === s).length;
  const zusatz = {
    rueckstaende: n ? "nur Maßnahmen aus Nichtkonformitäten" : null,
    vorschlaege: v ? `vertagt ${zahl("vertagt")} · abgelehnt ${zahl("abgelehnt")} · angenommen, geändert: ${KEINE_QUELLE}` : null,
  };
  return { ...seite, kennzahlen: seite.kennzahlen.map((k) => (zusatz[k.schluessel] ? { ...k, zusatz: zusatz[k.schluessel] } : k)) };
}

export function KennzahlenMitQuellen({ drole, schreibrechte, Ansicht }) {
  const nks = useAbweichungenWelt();
  const q = useQuery({ queryKey: ["koordination", "kennzahlen1221", drole || ""], queryFn: () => koordinationRepository.uebersicht({ drole, akteur: null, schreibRechte: schreibrechte }) });
  const uebersicht = q.isError || q.data === undefined ? null : q.data;
  const seite = useMemo(() => seiteMitQuellen({ nks, uebersicht, schreibrechte }), [nks, uebersicht, schreibrechte]);
  return <Ansicht seite={seite} />;
}
