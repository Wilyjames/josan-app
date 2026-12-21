// ============================================================
//  PLANSPIEL · LAGE IM PLANSPIEL — la porte (clé planspiel:v2_lage_1221, livrée AUS). Montée sous la ville par le relais
//  V2 du Planspiel (v2/ansicht/stadt/stadtHost.jsx#V2StadtTor, ligne complétée) : PlanspielTor.jsx (épinglé) n'est pas touché.
//  AUS : null, et LageOrt.jsx n'est jamais chargé (import à la demande). AN : la section « Lage », profils de la Lage seulement.
// ============================================================
import { appFaul as faul } from "../../../v2/kern/appFaul.js";
import { verlaufAkteur } from "../../../../lib/verlauf.js";
import { v2LageOrtAn, LAGE_ORT_PROFILE } from "./schalter.js";

const Ort = faul(() => import("./LageOrt.jsx"), { still: true });

/** `an`, `akteur` : les portes des bancs. Clé AUS ou profil hors Lage : null (rien chargé). */
export function lageOrtDazu({ an = v2LageOrtAn, akteur = verlaufAkteur } = {}) {
  if (!an()) return null;
  let profil = ""; try { profil = (akteur() || {}).drole || ""; } catch { profil = ""; }
  if (!LAGE_ORT_PROFILE.includes(profil)) return null;
  return <Ort key="planspiel-lage-1221" profil={profil} />;
}
