// ============================================================
//  FONCTIONS-1 · 25.12.2026 — DER TAG DES ZWILLINGS LÄUFT, AUCH WENN NIEMAND DIE LAGE ÖFFNET (Schlüssel vernetzung:alle_tueren_1225 ; AUS : nichts).
//  Drei Abläufe des Katalogs liefen nur bei offenem Bildschirm : la semaine close et la prévision de la suivante (Leitstand),
//  la Vorhersage de la semaine (Diagnose), la photographie du jour (Vorausblick). Ici : une fois par jour, dès qu'une personne de la
//  Leitung a l'app ouverte, sur n'importe quel écran. Chaque pas passe par SA porte d'aujourd'hui : droits, traces et « la première gagne » restent là-bas.
//  Jamais dans le monde de démonstration, jamais avant la carte des clés, jamais avec une lecture tombée : le pas attend le prochain passage (10 min).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { automatikDarf } from "../../../lib/automatikTor.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { berlinTag } from "../../../lib/dates.js";
import { nichtAllesGeladen, planWochenFehlen } from "../../../lib/planUngelesen.js";
import { leitstandGelaufen, leitstandVorab } from "./laden.js";
import { echteWelt } from "./vorab1224.js";
import { modulVerhaltenAn } from "../verhalten/schalter.js";
import { festzuhalten, montagVon, tagPlus } from "../verhalten/vorhersageZwilling.js";
import { VORHERSAGE_TUEREN } from "../verhalten/DiagnoseZwilling.jsx";
import { prognoseIstAn } from "../q2rest/prognoseIst.js";
import { prognoseFotoMerken, schonGemerkt } from "../q2rest/prognoseIstLaden.js";
import { dossierDa, fabrikenLaden, nochOffen, planFehlte } from "../q2/vorausNachholen1223.js";
import { quellenEhrlich } from "../etape6/quellenEhrlich1223.js";
import { medizinOffen, medizinVorab } from "../../verwaltung/medizinUrteil.js";

export const TAGESLAUF_SCHALTER = "vernetzung:alle_tueren_1225";
const LEITUNG = ["chefin", "master"];
const an = () => { try { return schalterAn(TAGESLAUF_SCHALTER) === true; } catch { return false; } };

/** Die Wochen, deren Vorhersage heute festgehalten wird : die laufende, und ab Freitag die nächste (vorher ist ihr Plan noch zu offen, und die erste gilt für immer). */
export function heuteFestzuhalten({ vorhersagen, weeks, heute }) {
  const mo = montagVon(heute);
  return festzuhalten({ vorhersagen, weeks, heute }).filter((v) => v.montag === mo || heute >= tagPlus(mo, 4));
}

const SCHRITTE = {
  /** Semaine close dans l'historique, prévision de la suivante : la même lecture que la Lage, si elle n'a pas déjà eu lieu. */
  async leitstand({ heute, drole }) { if (!leitstandGelaufen(heute, drole)) await leitstandVorab(heute, drole); return leitstandGelaufen(heute, drole); },
  async vorhersage({ heute, q }, tueren = VORHERSAGE_TUEREN) {
    if (!modulVerhaltenAn()) return true;
    if (!q || !Array.isArray(q.weeks) || !q.weeks.length || planWochenFehlen(q.weeks) || nichtAllesGeladen()) return false;
    const vorhersagen = await tueren.vorhersagenLesen(); if (!Array.isArray(vorhersagen)) return false;
    const neu = heuteFestzuhalten({ vorhersagen, weeks: q.weeks, heute });
    if (neu.length) await tueren.festhalten(neu, "Zwilling");
    return true;
  },
  async foto({ heute, q: roh }) {
    if (!prognoseIstAn() || schonGemerkt(heute)) return true;
    if (!dossierDa(roh && roh.vw) || medizinOffen() || nichtAllesGeladen()) return false;
    const { rechnen, f } = await fabrikenLaden(), q = quellenEhrlich(roh), d = await medizinVorab(() => rechnen(q, f));
    if (!d || nochOffen(d) || planFehlte(d)) return false;
    return (await prognoseFotoMerken({ q, d, heute })) !== null;
  },
};
export const _SCHRITTE = SCHRITTE;

/** Ein Schritt, der dreimal am Tag nicht zu Ende kam, wartet auf die nächste Öffnung : er liest sonst alle zehn Minuten umsonst. */
export const VERSUCHE = 3;
const FERTIG = new Set(), VERSUCHT = new Map(); let laeuft = false;
/** Bancs seulement. */
export const _tagesLaufLeeren = () => { FERTIG.clear(); VERSUCHT.clear(); laeuft = false; };

/** Ce qui reste à faire aujourd'hui, un pas après l'autre. → les noms des pas faits maintenant, ou null si rien ne devait partir. */
export async function tagesLauf(lesen, { schalter = an, darf = automatikDarf, wer = verlaufAkteur, tag = () => berlinTag(new Date()), echt = echteWelt, schritte = SCHRITTE } = {}) {
  const a = wer(), drole = a && a.drole, heute = tag();
  if (laeuft || !schalter() || !darf() || !LEITUNG.includes(drole) || !heute) return null;
  const offen = Object.keys(schritte).filter((s) => { const k = `${heute}|${drole}|${s}`; return !FERTIG.has(k) && (VERSUCHT.get(k) || 0) < VERSUCHE; });
  if (!offen.length) return null;
  laeuft = true;
  try {
    if ((await echt()) !== true) return null;
    const getan = [];
    for (const s of offen) {
      const k = `${heute}|${drole}|${s}`; VERSUCHT.set(k, (VERSUCHT.get(k) || 0) + 1);
      try { if ((await schritte[s]({ heute, drole, q: lesen() })) === true) { FERTIG.add(k); getan.push(s); } }
      catch (e) { console.warn(`[zwilling] Tageslauf ${s}`, e); }
    }
    return getan;
  } finally { laeuft = false; }
}
