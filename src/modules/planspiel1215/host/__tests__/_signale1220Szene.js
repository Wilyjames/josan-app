// P-INNEN-SIGNALE · 20.12.2026 (ordre n°102, L2) — LA SCÈNE du banc innen-signale-1220 (DONNÉES INVENTÉES), et le rendu de
// chaque intérieur par le vrai pont (innenLesen) et la vraie vue (ansichtFuer, renderToStaticMarkup ; pas de DOM dans ce dépôt).
// N'utilise QUE des fonctions présentes dans la prod af681c95c5 : le même fichier y produit la référence AUS (_signale1220Ref.json,
// scripts/c3-innen-signale-1220/ref.test.jsx), comparée à l'octet (toEqual) par le banc.
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { innenLesen, innenQuellen, INNEN_SCHALTER } from "../innen.js";
import { ansichtFuer } from "../innenAnsichten.js";
import { wocheKw51 } from "../../lesen/innen/__tests__/_domaenen-hilfe.js";
import { SIGNALE as PLAN, signalVon } from "../../../signale1216/signalPlan.js";

export const HEUTE = "2026-12-16";
export const PROFIL = "chefin";
export const DOMAENEN = Object.freeze(["antraege", "baustelle", "berichte", "fahrgemeinschaft", "finanzen", "fuhrpark", "kommunikation", "kraftstoff", "material", "mitarbeiter", "qm", "unterkunft", "verwaltung", "wochenplan", "signale"]);
export const LISTE = Object.freeze(["antraege", "berichte", "fahrgemeinschaft", "finanzen", "fuhrpark", "kommunikation", "kraftstoff", "material", "qm", "unterkunft", "verwaltung", "wochenplan"]);
export const FALLE = "FALLE-777";   // dans titel / text / details / daten de chaque message : jamais montré

/** Les clés AN de la scène : les intérieurs (sauf Projekte, qui reste AUS) et le moteur ; `plus` = les clés ajoutées. */
export function karteVon(plus = []) {
  const k = { "planspiel:innen_ansicht_1218": "an" };
  for (const [d, s] of Object.entries(INNEN_SCHALTER)) if (d !== "projekte") k[s] = "an";
  for (const s of plus) k[s] = "an";
  return k;
}

const MA = [{ id: "m1", name: "Testperson 1" }, { id: "m2", name: "Testperson 2" }];

/** Le type V2 qu'un code d'un lecteur désigne : le type lui-même, ou le type qui l'a repris (vorher « regel:/glocke:<code> »). */
export function typFuer(code) {
  return (signalVon(code) || PLAN.find((s) => (s.vorher || []).some((v) => v === `regel:${code}` || v === `glocke:${code}`)) || {}).typ || null;
}

/** Les messages de la Glocke (forme de notificationsRepository.list) : un par lecteur à liste, une personne, une Baustelle, et les pièges. */
export function meldungenVon(mods, bauId) {
  const M = [];
  let n = 0;
  const neu = (typ, extra = {}) => M.push({ id: `n${String(++n).padStart(2, "0")}`, typ, an: "dispo:chefin", created_at: "2026-12-15T08:00:00.000Z", gelesen_am: null, bestaetigt_am: null, prioritaet: "normal",
    titel: `${FALLE} titel`, text: `${FALLE} text`, details: { grund: FALLE }, daten: { name: FALLE, betrag: FALLE }, ...extra });
  for (const d of LISTE) {
    const codes = Object.keys((mods[d] && mods[d].SIGNALE) || {});
    const typ = codes.map(typFuer).find(Boolean);
    if (typ) neu(typ);
  }
  neu("fz_panne", { ziel: { view: "bestaetigungen", objekt: { art: "person", id: "m1" } } });
  neu("tausch_offen", { an: "ma:m1" });
  neu("material_nicht_bereit", { ziel: { art: "baustelle", id: bauId } });
  neu("abwesenheit_offen", { ziel: { objekt: { art: "person", id: "m1" } } });   // absence : jamais reliée
  neu("lohn_ist_abweichung", { ziel: { objekt: { art: "person", id: "m1" } } });  // paie : jamais
  neu("fz_panne", { bestaetigt_am: "2026-12-15T09:00:00.000Z", ziel: { objekt: { art: "person", id: "m1" } } });   // réglé
  return M;
}

export async function moduleLaden() {
  const mods = {};
  for (const d of LISTE) mods[d] = await import(`../../lesen/innen/${d}.js`);
  return mods;
}

/** Les sources de la scène (sans `meldungen` : l'appelant l'ajoute ou non). */
export function quellenVon(karte) {
  return innenQuellen({ karte, schalter: {}, dossiers: { ketten: [] }, leitstand: { weeks: wocheKw51(), projekte: [] } },
    { stammdatenMitarbeiter: MA, baustellenNamen: ["BS Nord"], an: (k) => karte[k] === "an" });
}

/** Lit et rend les 15 intérieurs : { [domaene]: { art, html, modell } }. */
export async function allesRendern(quellen, karte, extra = {}) {   // extra : options de plus pour innenLesen (L3 : meldungenWer)
  const an = (k) => karte[k] === "an";
  const out = {};
  for (const d of DOMAENEN) {
    const ziel = d === "baustelle" ? quellen.baustellen[0].id : d === "mitarbeiter" ? "m1" : null;
    const r = await innenLesen({ domaene: d, ziel }, { profil: PROFIL, heute: HEUTE, quellen, an, ...extra });
    const A = await ansichtFuer(d);
    const m = r && r.modell;
    const html = A && m ? renderToStaticMarkup(React.createElement(A, { innen: m, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel: d }], onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel", alle: [], onAlle: () => {}, auswahl: null, onAuswahl: () => {} })) : null;
    out[d] = { art: r ? r.art : null, html, modell: m || null };
  }
  return out;
}
