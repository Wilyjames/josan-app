// ============================================================
//  Z1 · CONTRE-AUDIT Q1 (13.12.2026, HF2) — le branchement des quatre manques dans le Leitstand (vue d'hier et premium),
//  un seul calcul pour les deux. Clé zwilling:q1_konzept_1213 ; AUS : null, l'appelant garde le calcul d'hier.
// ============================================================
import { q1KonzeptAn, systemFaelle, fristenSoll, bilanzSchluss, FRIST_HIER, vertragSoll, planLeser, TEAMLEITER_REGELN } from "./q1Konzept.js";
import { projektSoll, bilanzStunden, aktiveProjekte, ketteVoll } from "../leitstand/kette.js";
import { stundenVoll } from "../leitstand/ziele.js";
import { projektStand } from "../leitstand/lagePlan1223.js"; import { fristWirkt } from "../leitstand/fristenWirken.js";
import { trackerParameter } from "../../projekte/trackerEinstellungen.js"; import { einFenster, wochenEinFenster } from "../../../lib/einFenster1222.js";

const zeitraum = (p) => { try { return trackerParameter(p) || {}; } catch { return {}; } };

/** Les Fristen qui fixent les échéances du rang 3 (réglées si la clé des Fristen est allumée, sinon celles d'hier). */
export const fristTage = () => ({
  plan_bestaetigt: fristWirkt("objektiv", "plan_bestaetigt", FRIST_HIER.plan_bestaetigt, { einheit: "tage" }),
  ln_3t: fristWirkt("objektiv", "ln_3t", FRIST_HIER.ln_3t, { einheit: "werktage" }),
});

/**
 * @param daten  la lecture du Leitstand (kontoFehltMa, projekte)
 * @param faelle la file
 * @param v      ketteVoll de la fenêtre ({ kette, einsaetze })
 * @param heute  ISO
 * @returns null (clé AUS) | { faelle, fristen, vertrag, organisation, engpass, bilanz }
 */
/**
 * Les sources du Soll que le concept met avant l'historique (rangs 2 et 3) — pour CHAQUE appelant de sollJeGliederVoll
 * (Leitstand, Mein Regelkreis, Regler, Regler premium). Mission 195 / Q1 #55.
 * @param daten      la lecture du Leitstand (weeks, lnState, istState, projekte, stand, lnVersand)
 * @param heute      ISO
 * @param einsaetze  les Schichten déjà mesurées (sinon mesurées ici sur toutes les semaines lues)
 * @returns {} (clé AUS) | { fristen, vertrag }
 */
export function q1SollOptionen(daten, heute = "", einsaetze = null) {
  if (!q1KonzeptAn() || !daten) return {};
  let e = Array.isArray(einsaetze) ? einsaetze : null;
  if (!e) {
    try {
      const fe = einFenster(heute);   // PLAN 1222 (fix:ein_fenster_1222) : les échéances se lisent sur la fenêtre commune, comme au Leitstand ; AUS : null, toutes les semaines lues
      e = ketteVoll(Array.isArray(daten.weeks) ? wochenEinFenster(daten.weeks, heute) : [], { ...(fe ? { bis: fe.bis, wahr: daten.wahr || null } : {}), lnState: daten.lnState, istState: daten.istState, projekte: daten.projekte || [], stand: daten.stand, vorschau: false }).einsaetze;
    } catch { e = []; }
  }
  const tage = fristTage();
  const planVon = planLeser(daten.lnVersand, aktiveProjekte(daten.projekte));
  return { fristen: fristenSoll(e, heute, tage), vertrag: planVon ? vertragSoll(e, heute, planVon, tage) : {} };
}

/** #5 · Les heures que les faits du Teamleiter bloquent (Abläufe, tâches portant une Schicht) — une entrée pour profilSollAusGesamt. */
export function organisationBedingung(faelle = [], einsaetze = []) {
  let h = 0, n = 0;
  for (const f of Array.isArray(faelle) ? faelle : []) {
    if (!f || !TEAMLEITER_REGELN.includes(f.regel)) continue;
    n += 1;
    const x = stundenVoll(f, einsaetze);
    if (x && x.art !== "geschaetzt") h += x.h;   // seules les heures d'une Schicht (mesurées ou du plan) : jamais un forfait
  }
  return { key: "organisation", profil: "teamleiter", gemessen: true, faelle: n, stunden: Math.round(h * 10) / 10, einheit: "h" };
}

export function q1Rechnen(daten, faelle = [], v = null, heute = "") {
  if (!q1KonzeptAn() || !v) return null;
  const einsaetze = Array.isArray(v.einsaetze) ? v.einsaetze : [];
  const sys = systemFaelle(daten && daten.kontoFehltMa, einsaetze);
  return {
    faelle: sys.length ? [...(Array.isArray(faelle) ? faelle : []), ...sys] : faelle,
    ...q1SollOptionen(daten, heute, einsaetze),
    organisation: organisationBedingung(faelle, einsaetze),
    engpass: v.kette && v.kette.engpass ? v.kette.engpass : null,
    bilanz: bilanzSchluss(aktiveProjekte(daten && daten.projekte), heute, { projektSoll, bilanzStunden, zeitraum, stand: (p) => projektStand(p, aktiveProjekte(daten && daten.projekte), daten && daten.weeks, heute) }),
  };
}

// ------------------------------------------------------------
//  Q1 #68 · AVANT D'ENREGISTRER, L'EFFET : une Frist « objektiv » qui fixe une échéance de la chaîne (plan_bestaetigt →
//  maillon 3, ln_3t → maillon 5) — le Soll du maillon aujourd'hui avec la valeur actuelle et avec la valeur proposée, sur les
//  Schichten des semaines lues. Les étapes d'Ablauf ont leur rejeu au serveur (28 jours) ; les autres sortes n'en ont pas.
// ------------------------------------------------------------
export const FRIST_GLIED = Object.freeze({ plan_bestaetigt: 3, ln_3t: 5 });

/**
 * @returns null (clé AUS, Frist sans maillon, rien de planifié) | { glied, alt: { wert, faellig_h }, neu: { wert, faellig_h }, geplant_h }
 */
export function fristWirkungKette(element, wertNeu, daten, heute = "") {
  if (!q1KonzeptAn() || !daten) return null;
  const nr = FRIST_GLIED[element];
  const w = Number(wertNeu);
  if (!nr || !Number.isFinite(w) || w < 0) return null;
  let e = [];
  try { e = ketteVoll(Array.isArray(daten.weeks) ? daten.weeks : [], { lnState: daten.lnState, istState: daten.istState, projekte: daten.projekte || [], stand: daten.stand, vorschau: false }).einsaetze; } catch { e = []; }
  const tage = fristTage();
  const alt = fristenSoll(e, heute, tage)[nr];
  const neu = fristenSoll(e, heute, { ...tage, [element]: w })[nr];
  if (!alt || !neu) return null;
  return { glied: nr, alt: { wert: alt.wert, faellig_h: alt.faellig_h }, neu: { wert: neu.wert, faellig_h: neu.faellig_h }, geplant_h: alt.geplant_h };
}
