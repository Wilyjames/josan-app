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
import { fassungStoppAn } from "../../../../planspielFassung/stopp/schalter.js"; import { fassungProjektAn } from "../../../../planspielFassung/projekt/schalter.js"; import { fahrtAnalyseAn } from "../../fahrtAnalyseOrt1222.js"; import { vorliebenAn } from "../../../../planspielFassung/vorlieben/schalter.js";
import { fassungAntwortAn } from "../../../../planspielFassung/antwort/schalter.js";
import { LOEST_SCHALTER } from "../../../../../lib/zwilling/loesen/vertrag.js";
import { dreiStadtAn } from "../../../../zielPlan1224/stadt/schalter.js";
import { teamStadtAn } from "../../../../planspielFassung/team/schalter.js";
import { verlaufAkteur } from "../../../../../lib/akteurKarte.js"; import { darfHandeln, liestPlanspiel } from "../../fassungHandeln1223.js";

const loestAn = (an) => { try { return an(LOEST_SCHALTER) === true; } catch { return false; } };
export function handAn(an = schalterAn) { try { return an(PLAN_KONZEPT_SCHALTER) === true || villeFristenAn(an); } catch { return false; } }

let FENSTER = null;
const Empfang = faul(() => import("../../../../planspielFassung/geste/GesteEmpfang.jsx"), { still: true });
const Regeln = faul(() => import("../../../../planspielFassung/regeln/EinstellenEmpfang.jsx"), { still: true });   // L1 : les réglages de la page (planspiel:fassung_einstellen_1223)
const Stopp = faul(() => import("../../../../planspielFassung/stopp/StoppEmpfang.jsx"), { still: true });   // L3 : le vrai Stopp par Bereich (planspiel:fassung_stopp_1223)
const Antwort = faul(() => import("../../../../planspielFassung/antwort/AntwortEmpfang.jsx"), { still: true });   // L3b : Ja, Nein, Einspruch aux propositions (planspiel:fassung_antwort_1223)
const Projekt = faul(() => import("../../../../planspielFassung/projekt/ProjektEmpfang.jsx"), { still: true });   // L6 : « Als Projekt vorbereiten » (planspiel:fassung_projekt_1223)
const Fahrt = faul(() => import("../../../../planspielFassung/fahrt/FahrtEmpfang.jsx"), { still: true });   // L15 : « Passen die Vorschläge noch? » dans la page (planspiel:fahrt_analyse_1222, la clé de l'ancienne ville)
const Vorlieben = faul(() => import("../../../../planspielFassung/vorlieben/VorliebenEmpfang.jsx"), { still: true });   // L12 : « Vorlieben (nur bei Gleichstand) » dans la page (concept:v2_praeferenzen_1220 + fix:planspiel_l14_ecrans_v2_1221, les clés de l'ancien écran)
const Loesen = faul(() => import("../../../../planspielFassung/loesen/LoesenEmpfang.jsx"), { still: true });   // JUMEAU-1 24.12 : les boutons « jetzt erinnern » de la ville (zwilling:loest_alles_1224)
const DreiPlaene = faul(() => import("../../../../zielPlan1224/stadt/DreiPlaeneEmpfang.jsx"), { still: true });   // ZWILLING-SMART-4 25.12 : « Neue Baustelle: Plan A, B oder C » (zwilling:drei_plaene_stadt_1225)
const Team = faul(() => import("../../../../planspielFassung/team/TeamEmpfang.jsx"), { still: true });   // JUMEAU-2 25.12 : le fil Team à côté de la ville (zwilling:team_1225)
/** Rend null (utilisable tel quel dans du JSX). PLANSPIEL-FASSUNG 23.12 (planspiel:fassung_geste_1223) : rend l'oreille de la page « In der App
 *  übernehmen », qui a besoin de cette fenêtre-ci ; les deux clés AUS : null, rien n'est chargé.
 *  Chaque oreille : sa clé et un profil qui lit la page ; la porte (droit relu au geste) est dans l'oreille, qui pose ou retire la marque de l'app selon le droit : sans marque, la page n'a pas de bouton. */
const profilJetzt = () => (verlaufAkteur() || {}).drole;
export function handFensterMelden(f, an = schalterAn, profil = profilJetzt) {
  const geste = fassungGesteAn(an);
  FENSTER = (handAn(an) || geste) && f && typeof f === "object" ? f : null;
  const p = profil(), liest = liestPlanspiel(p), teile = [geste && FENSTER && liest && Empfang, fassungEinstellenAn(an) && f && liest && Regeln, fassungStoppAn(an) && f && darfHandeln(p, "stopp") && Stopp, fassungAntwortAn(an) && f && liest && Antwort, fassungProjektAn(an) && f && liest && Projekt, fahrtAnalyseAn(an) && f && liest && Fahrt, vorliebenAn(an) && f && liest && Vorlieben, loestAn(an) && f && liest && Loesen, dreiStadtAn(an) && f && liest && DreiPlaene, teamStadtAn(an) && f && f.team && liest && Team].filter(Boolean);   // Projekt, Fahrt, Vorlieben : chacun relit le droit lui-même
  return teile.length ? createElement(Suspense, { fallback: null }, ...teile.map((T, i) => createElement(T, T === Fahrt ? { key: i, weeks: f.weeks, sd: f.stammdaten } : T === Team ? { key: i, team: f.team } : T === Vorlieben ? { key: i, sd: f.stammdaten } : { key: i }))) : null;
}
export const handFenster = () => FENSTER;
