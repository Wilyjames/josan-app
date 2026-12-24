// ============================================================
//  Z1 · C16 (13.12.2026) — LA BANDE ZWILLING TRIÉE PAR HEURES MESURÉES (clé zwilling:concept_reste_1213).
//  La bande d'hier triait par heures « quand le fait les porte » — or aucun fait ne les portait : le tri retombait sur le
//  rang. Ici chaque fait reçoit ses heures en jeu mesurées sur le plan (effekt.js) ; la liste se range par heures, puis
//  par l'ordre d'avant ; la somme des heures connues et la meilleure action suivent. AUS : la bande d'hier, inchangée.
// ============================================================
import { useMemo } from "react";
import { conceptResteAn } from "./schalter.js";
import { useConceptPlan, useServerFakten } from "./laden.js";
import { mitStunden, nachEffektSortieren, summeImSpiel, schichtenFuerFakt } from "./effekt.js"; import { chiffresEinsatzAn, stundenEinmal, stundenBasisText } from "../../../lib/hotfixChiffresEinsatz1215.js";   // hotfix:chiffres_einsatz_1215 (AUS : rien)
import { berlinTag } from "../../../lib/dates.js"; import { vorbeiZuletzt } from "../../../lib/ausfallVorbei1224.js";
import { useStundenAbgleich } from "../messung/stundenAbgleich.js";   // MESURE 76 : heures déposées au serveur (zwilling:messung_alles_1213 ; AUS : rien)

/** L'état de la bande, ses faits annotés et triés par heures en jeu. `plan` null : la bande telle quelle. */
export function bandMitStunden(s, plan, { heute = berlinTag(new Date()) } = {}) {
  if (!s || !plan || !Array.isArray(plan.schichten)) return s;
  const lohn = s.schutz === "lohn";
  if (lohn) return s;   // écran de paie : l'avancement seul, aucune Schicht ni personne n'est relue
  const faelle = vorbeiZuletzt(nachEffektSortieren(mitStunden(s.faelle, plan.schichten, { heute })), `${heute}T12:00:00Z`);
  const gemessen = faelle.filter((e) => !e.nichtGemessen);
  const stunden = summeImSpiel(gemessen);
  if (chiffresEinsatzAn()) { const b = stundenEinmal(gemessen, (e) => schichtenFuerFakt(e, plan.schichten, { heute })); return { ...s, faelle, stunden: b ? b.stunden : s.stunden, ...(b && stundenBasisText(b) ? { stundenBasis: stundenBasisText(b) } : {}), beste: gemessen[0] || null }; }   // hotfix:chiffres_einsatz_1215 : chaque Schicht une fois, et la base (AUS : la somme d'aujourd'hui)
  return { ...s, faelle, stunden: stunden != null ? stunden : s.stunden, beste: gemessen[0] || null };
}

/** Le crochet de la bande : AUS → { s inchangé, reste.an false } et rien n'est lu. */
export function useBandReste(ein, s) {
  const an = !!(ein && conceptResteAn());
  const plan = useConceptPlan(an);
  const fakten = useServerFakten(an);
  useStundenAbgleich(an, plan, fakten, berlinTag(new Date()));
  const s2 = useMemo(() => (an ? bandMitStunden(s, plan) : s), [an, s, plan]);
  return { s: s2, reste: { an, plan, fakten } };
}
