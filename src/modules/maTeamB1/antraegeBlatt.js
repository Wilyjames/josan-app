// FIX-TEAM · inventaire n°5 — où mène une entrée de la feuille palette « Anträge & Belege » (C2Menu) ouverte
// depuis l'en-tête de Team. Pur : aucune lecture, aucune écriture. Jamais l'onglet legacy « antr » (grille emoji).
import { einreichenZiel } from "../chat/einreichen.js";
import { TEAM_DISPOSITION } from "../chat/einreichenZiel.js";

/** → { art: "dispo", topic } | { art: "formular", formular } | { art: "abteilung", abteilungId, label, text } | null */
export function blattZiel(eintrag, { nurLesen = false } = {}) {
  if (!eintrag || nurLesen) return null;   // règle viewAs : la vue empruntée ne dépose rien
  const f = eintrag.formular;
  if (f && f.faden === TEAM_DISPOSITION) return { art: "dispo", topic: f.topic || "allgemein" };
  if (f) return { art: "formular", formular: f };
  const z = einreichenZiel(eintrag);
  if (z && z.id !== TEAM_DISPOSITION) return { art: "abteilung", abteilungId: z.id, label: z.label, text: eintrag.vorlage || "" };
  return null;
}
