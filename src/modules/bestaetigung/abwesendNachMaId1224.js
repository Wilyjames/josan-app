// 24.12.2026 — abwesenheit:nach_maid_1224 : l'absence appartient au numéro de la personne, pas à son nom.
//  Hier : à l'ouverture d'une semaine, le congé d'un homonyme levait la confirmation de l'autre ; une demande d'avant un changement de nom ne comptait plus.
//  AN : deux numéros connus décident ; sinon le nom, comme hier (deckung.js, même règle au serveur : 20261224003500).
//  AUS (défaut) : la lecture d'hier, à l'identique. Fiche : docs/schalter/abwesenheit-nach-maid-1224.md
import { schalterAn } from "../../lib/schalterKarte.js";
import { gleicherName } from "../../lib/format.js";
import { maByName } from "../../lib/lohn.js";
import { buildAbsences } from "../../lib/woche.js";

export const NACH_MAID_SCHALTER = "abwesenheit:nach_maid_1224";
export const nachMaIdAn = () => { try { return schalterAn(NACH_MAID_SCHALTER) === true; } catch { return false; } };
const leute = (sd) => ((sd && sd.mitarbeiter) || []).filter(Boolean), txt = (v) => String(v ?? "").trim();
const ISO = /^\d{4}-\d{2}-\d{2}/;

/** Le numéro d'une case qui n'en porte pas ; AN : seulement si une seule fiche a ce nom. */
export function maIdAusName(sd, name) {
  if (nachMaIdAn() && leute(sd).filter((m) => gleicherName(m.name, name)).length > 1) return undefined;
  const m = maByName(sd, name); return m ? m.id : undefined;
}
/** Les absences de CETTE personne ce jour-là, à son nom de la case. `abs` : buildAbsences(antraege), déjà fait par l'écran ; AUS : rendu tel quel. */
export function absenzenFuer({ antraege, abs, sd, name, id, iso }) {
  if (!nachMaIdAn()) return abs;
  const m = id && leute(sd).find((x) => x.id === id), anders = m && m.name && !gleicherName(m.name, name) ? m.name : null;
  const bekannt = new Set(leute(sd).map((x) => txt(x.id)).filter(Boolean)), meine = [];
  for (const a of Array.isArray(antraege) ? antraege : []) {
    if (!a || (ISO.test(txt(a.von)) && txt(a.von).slice(0, 10) > iso) || (ISO.test(txt(a.bis || a.von)) && txt(a.bis || a.von).slice(0, 10) < iso)) continue;
    const aid = txt(a.mitarbeiterId || a.maId);
    if (m && bekannt.has(aid) ? aid === txt(id) : gleicherName(a.name, name) || (anders && gleicherName(a.name, anders))) meine.push({ ...a, name });
  }
  return buildAbsences(meine);
}
