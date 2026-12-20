// ============================================================
//  NUIT 30.11 · LOT L3 vague 2 (C10-LN, étape 6b) — « ZUR KORREKTUR
//  ZURÜCKGEBEN » ARRIVE CHEZ L'ÉMETTEUR, AVEC SON MOTIF ET SA FRIST.
//
//  LE DÉFAUT (base eab71a3d38) : la phase `in_korrektur` (LnDossier ›
//  « Phase setzen ») ne sonnait qu'au LN-Management lui-même
//  (dossierRepository.js `ln_phase` → dispo:lnb), et l'écran ne transmettait
//  jamais la Frist (`korrekturFrist` restait vide) : celui qui devait corriger
//  ne connaissait ni le motif de la reprise ni l'échéance.
//
//  LE GESTE, sous read_from["ln:in_korrektur_glocke_1130"] = "an" (AUS :
//  l'écran et la porte d'hier, octet pour octet) :
//   · LnDossier montre un champ « Korrekturfrist » (date) quand la phase
//     choisie est `in_korrektur`, et la passe à la porte ;
//   · la porte `phaseSetzen` envoie `ln_in_korrektur` à `ma:<émetteur>` (le
//     déposant du rec, `lnEinreicherName`), avec le motif et la Frist, une fois
//     par dossier (le jour visé), id stable `ln-in-korrektur:<clé>` ;
//   · `phaseZuruecknehmen` la retire.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { maByName } from "../../lib/lohn.js";
import { ttFor } from "../../i18n.js";
import { lnEinreicherName } from "./einreicher.js";

export const LN_IN_KORREKTUR_SCHALTER = "ln:in_korrektur_glocke_1130";

export function lnInKorrekturGlockeAn() {
  try { return schalterAn(LN_IN_KORREKTUR_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => String(v == null ? "" : v).trim();
export const glockenIdInKorrektur = (key) => `ln-in-korrektur:${key}`;

/** Une Frist lisible « AAAA-MM-JJ » (jour réel), ou "". */
export function fristIso(v) {
  const s = txt(v);
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return "";
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3] ? s : "";
}
const fristDe = (iso) => (iso ? iso.split("-").reverse().join(".") : "");

/** L'émetteur d'un jour de dossier, résolu dans les Stammdaten : { maId, sprache, name } ou null. */
export function einreicherVon(tag, stammdaten) {
  const name = lnEinreicherName({ rec: (tag && tag.rec) || null, team: [] });
  if (!txt(name)) return null;
  const m = maByName(stammdaten || { mitarbeiter: [] }, name);
  return m && m.id ? { maId: String(m.id), sprache: m.sprache || "de", name: txt(name) } : null;
}

/** La cloche pour l'émetteur, ou null (AUS, autre phase, émetteur inconnu). */
export function inKorrekturGlocke({ key, phase, grund = "", frist = "", einreicher = null, baustelle = "" } = {}) {
  if (!lnInKorrekturGlockeAn() || phase !== "in_korrektur") return null;
  if (!einreicher || !txt(einreicher.maId) || !txt(key)) return null;
  const L = einreicher.sprache || "de";
  const f = fristIso(frist);
  return {
    id: glockenIdInKorrektur(key), an: "ma:" + txt(einreicher.maId), typ: "ln_in_korrektur", prioritaet: "wichtig",
    titel: ttFor(L, "Leistungsnachweis zur Korrektur"),
    text: [txt(baustelle), txt(grund), f ? `${ttFor(L, "Frist")}: ${fristDe(f)}` : ""].filter(Boolean).join(" · "),
    ziel: { tab: "antr", bereich: "ln" },
  };
}
