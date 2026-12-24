// ============================================================
//  ZIEL → PLAN · zielPlan1224/ZielPlanHost.jsx (ZWILLING-SMART-4, 24.12.2026) — le raccord de « Ein Ziel, drei Pläne » sous « Ziel suchen »
//  (onglet « Vergleich » des réglages du Zwilling). Clé zwilling:ziel_drei_plaene_1224 (AUS : null, aucun crochet, rien n'est lu).
//  Le plan est celui que l'app a déjà chargé (`useAppStand`). Les deux portes d'écriture ne sont remises qu'à un profil qui a le droit
//  d'écrire le plan (lib/roles.js `darfSchreiben("plan")`, la règle des gestes de Wily) ; les autres voient les trois plans, sans bouton.
//  Le serveur juge de toute façon chaque écriture.
// ============================================================
import { useMemo } from "react";
import { useAppStand } from "../v2/anschluss/QuellenBand.jsx";
import { betragRolle } from "../v2/ansicht/inverse/reelSchalter.js";
import { verlaufAkteur } from "../../lib/akteurKarte.js";
import { darfSchreiben } from "../../lib/roles.js";
import { dreiPlaeneAn } from "./dreiPlaene.js";
import { DreiPlaene } from "./DreiPlaene1224.jsx";
import { zielPlanTuerenFaul } from "./uebernehmen.js";

const heuteBerlin = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const akteur = () => { try { return verlaufAkteur() || {}; } catch { return {}; } };
/** Le profil courant peut-il écrire le plan ? Lecteur qui lève, profil absent : non. */
const darfPlanSchreiben = (a = akteur()) => { try { return !!a.drole && darfSchreiben("plan", a.drole) === true; } catch { return false; } };

function Innen({ stand: standVon, heute: heuteVon }) {
  const live = useAppStand(), a = akteur(), schreibt = darfPlanSchreiben(a);
  const tueren = useMemo(() => (schreibt ? zielPlanTuerenFaul() : null), [schreibt]);
  return <DreiPlaene stand={standVon === undefined ? live : standVon} heute={heuteVon || heuteBerlin()} rolle={betragRolle()} tueren={tueren} wer={String(a.name || "").trim()} />;
}

export function ZielPlanHost({ stand = undefined, heute = undefined, an = dreiPlaeneAn }) {
  if (!an()) return null;
  return <Innen stand={stand} heute={heute} />;
}
