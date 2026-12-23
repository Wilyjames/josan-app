// ============================================================
//  PLAN 1222 · HAND — LA PORTE DE LA FENÊTRE. App.jsx (vue mein_zwilling) y dépose ce qu'elle tient déjà : les semaines, la
//  Stammdatei, updateWeek, les setters de l'envoi, le jugement « darf eingeplant werden » et `ziel` (oeffneZiel).
//  Clé AUS : rien n'est gardé. Aucune lecture, aucune écriture, aucune copie : des références.
// ============================================================
import { createElement, Suspense } from "react"; import { faul } from "../../../../../components/FaulerBildschirm.jsx";
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { PLAN_KONZEPT_SCHALTER } from "./_vertrag.js";
import { villeFristenAn } from "../ville-fristen/schalter.js";   // VILLE-FRISTEN 22.12 : la main sert aussi la ville d'aujourd'hui (planspiel:ville_fristen_1222 ; AUS : la porte d'avant)
import { fassungGesteAn } from "../../../../planspielFassung/geste/schalter.js";
import { fassungEinstellenAn } from "../../../../planspielFassung/regeln/schalter.js";
import { fassungStoppAn } from "../../../../planspielFassung/stopp/schalter.js";
import { fassungAntwortAn } from "../../../../planspielFassung/antwort/schalter.js";
import { verlaufAkteur } from "../../../../../lib/akteurKarte.js"; import { darfHandeln, liestPlanspiel } from "../../fassungRecht1223.js";

export function handAn(an = schalterAn) { try { return an(PLAN_KONZEPT_SCHALTER) === true || villeFristenAn(an); } catch { return false; } }

let FENSTER = null;
const Empfang = faul(() => import("../../../../planspielFassung/geste/GesteEmpfang.jsx"), { still: true });
const Regeln = faul(() => import("../../../../planspielFassung/regeln/EinstellenEmpfang.jsx"), { still: true });   // L1 : les réglages de la page (planspiel:fassung_einstellen_1223)
const Stopp = faul(() => import("../../../../planspielFassung/stopp/StoppEmpfang.jsx"), { still: true });   // L3 : le vrai Stopp par Bereich (planspiel:fassung_stopp_1223)
const Antwort = faul(() => import("../../../../planspielFassung/antwort/AntwortEmpfang.jsx"), { still: true });   // L3b : Ja, Nein, Einspruch aux propositions (planspiel:fassung_antwort_1223)
/** Rend null (utilisable tel quel dans du JSX). PLANSPIEL-FASSUNG 23.12 (planspiel:fassung_geste_1223) : rend l'oreille de la page « In der App
 *  übernehmen », qui a besoin de cette fenêtre-ci ; les deux clés AUS : null, rien n'est chargé.
 *  Chaque oreille : sa clé et un profil qui lit la page ; la porte (droit relu au geste) est dans l'oreille, qui pose ou retire la marque de l'app selon le droit : sans marque, la page n'a pas de bouton. */
const profilJetzt = () => (verlaufAkteur() || {}).drole;
export function handFensterMelden(f, an = schalterAn, profil = profilJetzt) {
  const geste = fassungGesteAn(an);
  FENSTER = (handAn(an) || geste) && f && typeof f === "object" ? f : null;
  const p = profil(), liest = liestPlanspiel(p), teile = [geste && FENSTER && liest && Empfang, fassungEinstellenAn(an) && f && liest && Regeln, fassungStoppAn(an) && f && darfHandeln(p, "stopp") && Stopp, fassungAntwortAn(an) && f && liest && Antwort].filter(Boolean);
  return teile.length ? createElement(Suspense, { fallback: null }, ...teile.map((T, i) => createElement(T, { key: i }))) : null;
}
export const handFenster = () => FENSTER;
