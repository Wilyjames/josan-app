// ============================================================
//  PLAN 1222 · HAND — LA PORTE DE LA FENÊTRE. App.jsx (vue mein_zwilling) y dépose ce qu'elle tient déjà : les semaines, la
//  Stammdatei, updateWeek, les setters de l'envoi, le jugement « darf eingeplant werden » et `ziel` (oeffneZiel).
//  Clé AUS : rien n'est gardé. Aucune lecture, aucune écriture, aucune copie : des références.
// ============================================================
import { createElement, lazy, Suspense } from "react";
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { PLAN_KONZEPT_SCHALTER } from "./_vertrag.js";
import { villeFristenAn } from "../ville-fristen/schalter.js";   // VILLE-FRISTEN 22.12 : la main sert aussi la ville d'aujourd'hui (planspiel:ville_fristen_1222 ; AUS : la porte d'avant)
import { fassungGesteAn } from "../../../../planspielFassung/geste/schalter.js";

export function handAn(an = schalterAn) { try { return an(PLAN_KONZEPT_SCHALTER) === true || villeFristenAn(an); } catch { return false; } }

let FENSTER = null;
const Empfang = lazy(() => import("../../../../planspielFassung/geste/GesteEmpfang.jsx"));
/** Rend null (utilisable tel quel dans du JSX). PLANSPIEL-FASSUNG 23.12 (planspiel:fassung_geste_1223) : rend l'oreille de la page « In der App
 *  übernehmen », qui a besoin de cette fenêtre-ci ; AUS : null, rien n'est chargé. */
export function handFensterMelden(f, an = schalterAn) {
  const geste = fassungGesteAn(an);
  FENSTER = (handAn(an) || geste) && f && typeof f === "object" ? f : null;
  return geste && FENSTER ? createElement(Suspense, { fallback: null }, createElement(Empfang)) : null;
}
export const handFenster = () => FENSTER;
