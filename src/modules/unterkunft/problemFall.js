// M1.ba-01 · 12.11.2026 — le cas « Unterkunft-Problem » : clé, interrupteur, lecture et filtre « meine Meldungen ».
// Fichier à part (sans dépendance à repository.js) : l'écran MA et le bureau le lisent même là où repository.js est simulé.
import { sGet } from "../../lib/storage.js";
import { gleicherName } from "../../lib/format.js";
import { schalterAn } from "../../data/backendFlag.js";

export const UK_PROBLEM_KEY = "state:unterkunft_probleme";
export const UK_PROBLEM_SCHALTER = "unterkunft:meldung_status";
export const UK_PROBLEM_QK = ["unterkunft", "probleme"];
export const ukProblemFallAn = () => { try { return schalterAn(UK_PROBLEM_SCHALTER); } catch { return false; } };
export const ukProblemGlockenId = (id, drole) => `uk-problem:${id}:${drole}`;
export async function ukProblemeListe() {
  const s = await sGet(UK_PROBLEM_KEY, {});
  return Array.isArray(s && s.probleme) ? s.probleme : [];
}
/** Les signalements d'UN Mitarbeiter (maId d'abord, le nom en repli sans maId) — « meine Meldungen ». */
export function ukMeineMeldungen(liste, { maId, name } = {}) {
  return (liste || []).filter((p) => p && ((p.maId && maId != null && String(p.maId) === String(maId)) || (!p.maId && name && gleicherName(p.von, name))))
    .sort((a, b) => String(b.ts || "").localeCompare(String(a.ts || "")));
}
