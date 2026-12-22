// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — LES 117 SIGNAUX D'AUJOURD'HUI COMME ÉVÉNEMENTS (signale1216/signalPlan.js ; PUR).
//  Source unique de la liste, des noms et des destinataires : signalPlan.js, lue ici, jamais recopiée. Cette table ne dit qu'une chose :
//  ce que le cas retire à une Schicht. Absent de la table = ne retire rien, et c'est DIT. Un signal ajouté demain est donc jouable le
//  jour même, sans chiffre inventé. Forme : [art, glied?, bedingung?] (mêmes sens que signale.js ; un code des 46 garde SA ligne).
// ============================================================
import { SIGNALE as LISTE } from "../../../../signale1216/signalPlan.js";
import { SIGNALE as ALT, signalAlsEreignis as ausDen46, signalTitel, ohneRechnung, zeileAlsEreignis } from "./signale.js";
import { pflichtFelder } from "./_vertrag.js";

const HAENGT = "stunden_offen";
export const WIRKUNG_117 = Object.freeze({
  // véhicule, trajet, maison, matériel
  fz_tuev: ["tuev_ab"], fz_panne: ["panne"], fz_bedarf: [HAENGT, 4, "fahrzeug"], fz_anfrage: [HAENGT, 4, "fahrzeug"], fahrgemeinschaft_problem: [HAENGT, 4, "fahrt"],
  unterkunft_entscheidung: [HAENGT, 4, "unterkunft"], unterkunft_abgewaehlt: [HAENGT, 4, "unterkunft"], unterkunft_vertrag_frist: ["unterkunft_weg"], unterkunft_problem: ["unterkunft_weg"], miete_ende: ["material_fehlt"],
  // le plan et les personnes
  team_posten_ohne_loesung: [HAENGT, 2], schicht_zuweisung: [HAENGT, 3], bestaetigung_offen: [HAENGT, 3], bestaetigung_erinnerung: [HAENGT, 3], planungsfall_offen: [HAENGT, 3], schicht_aenderung: ["plan_aenderung"],
  ma_absage: ["ausfall"], schicht_ohne_ersatz: ["ausfall"], abwesenheit_konflikt: ["ausfall"], ma_notfall: ["ausfall"], krankmeldung_neu: ["krank"],
  dokument_ablauf: ["nachweis_ab"], nachweis_blockiert_einsatz: ["ausfall", 3, "person_regel"], unterweisung_faellig: [HAENGT, 4, "einweisung"],
  // sur place
  checkin_fehlt: [HAENGT, 4], problem_gemeldet: [HAENGT, 4], chat_problem: [HAENGT, 4], v2_falsch_bereit: [HAENGT, 4],
  // la preuve et la facture
  ln_klaerung: ["ln_abgelehnt"], ln_zuordnung: [HAENGT, 5], ln_korrektur: [HAENGT, 5], stunden_ohne_lv: [HAENGT, 7],
});
const JE = new Map(LISTE.map((s) => [s.typ, s]));
const SONDER = { mitarbeiter: null, traeger: null, auftraggeber: null, jedes: null };
/** Le profil de l'app qui agit ; null : la personne elle-même, ou celle qui porte l'étape. */
export const profilVon = (s) => (s ? s.an.concat(s.nachfasser || []).find((p) => !(p in SONDER)) || null : null);

/** → null (inconnu) | [profil, art|null, glied?, bedingung?, name] */
export function zeile117(typ) {
  const s = JE.get(String(typ)); if (!s) return null;
  const alt = Object.prototype.hasOwnProperty.call(ALT, s.typ) ? ALT[s.typ] : null;
  if (alt) return [alt[0], alt[1], alt[2], alt[3], s.name];
  const w = Object.prototype.hasOwnProperty.call(WIRKUNG_117, s.typ) ? WIRKUNG_117[s.typ] : [null];
  return [profilVon(s), w[0], w[1], w[2], s.name];
}
/** Le signal calculable d'un pas du catalogue de 1216 (« ablauf#nr ») → les ids d'Ablauf qui en portent un : Map(ablauf → [typ]). */
export const signaleJeAblauf = () => {
  const m = new Map();
  for (const s of LISTE) { const z = zeile117(s.typ); if (!z[1] || !s.ablauf || !s.ablauf.includes("#")) continue; const a = s.ablauf.split("#")[0]; m.set(a, [...(m.get(a) || []), s.typ]); }
  return m;
};
/** Un code des 46 ou un des 117 → null | { ohneRechnung, … } | { ereignis }. Le même code dans les deux listes : la ligne des 46. */
export function signalAlsEreignis(e) {
  const alt = ausDen46(e); if (alt) return alt;
  const z = zeile117(e && e.code); if (!z) return null;
  return z[1] ? zeileAlsEreignis(e, z, z[4]) : ohneRechnung(z[0], z[4]);
}
/** Ce que la personne doit choisir (le maillon vient de la table, jamais d'elle). */
export const felderVon = (art) => (!art ? [] : art === HAENGT ? ["schichtIds"] : pflichtFelder(art));
/** Tout ce que « Wenn? » peut proposer comme signal, une ligne par code : `felder` = ce qu'il faut choisir ; art null = ne kostet keine Schicht. */
export const signalVerzeichnis = () => [
  ...LISTE.map((s) => { const z = zeile117(s.typ); return { code: s.typ, name: s.name, profil: z[0], art: z[1], felder: felderVon(z[1]), liste: "heute" }; }),
  ...Object.entries(ALT).filter(([c]) => !JE.has(c)).map(([c, z]) => ({ code: c, name: signalTitel(c), profil: z[0], art: z[1], felder: felderVon(z[1]), liste: "konzept" })),
];
export const TYPEN_117 = Object.freeze(LISTE.map((s) => s.typ));
