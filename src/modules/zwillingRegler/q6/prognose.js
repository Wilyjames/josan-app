// ============================================================
//  Z1 · Q6 (13.12.2026) — concept ch. 16.4 / 16.6 : « une seule carte, du fait à la prévision ».
//  Le fait = l'exception qui coûte le plus d'heures cette semaine (mêmes calculs que le Leitstand) ;
//  la prévision = la MÊME cause mesurée sur les Schichten planifiées de la semaine prochaine, et la chaîne
//  de la semaine prochaine (plan et confirmations : rien n'est encore fait). Aucun chiffre inventé :
//  sans plan pour la semaine prochaine, la prévision dit qu'elle ne sait pas.
// ============================================================
import { leitstandRechnen, heldSatz } from "../leitstandPremium/modell.js"; import { einFensterAn, wochenTage } from "../../../lib/einFenster1222.js";

/**
 * @returns null (plan non lu) | { fakt: exception|null, prognose: null | { basis, luecke, eng:{label,verlust}|null,
 *          gleich:{ stunden, stundenArt }|null } }
 *   prognose null : la semaine prochaine n'a aucune heure planifiée.
 *   gleich null   : la même cause ne touche aucune Schicht planifiée la semaine prochaine.
 */
export function faktenPrognose(daten, faelle = [], heute, woche = null) {   // hotfix:leitstand_schnell_1214 : « woche » = le leitstandRechnen(…, "woche") déjà calculé (sinon recalculé, comme hier)
  const jetzt = woche || leitstandRechnen(daten, faelle, heute, "woche");
  if (!jetzt) return null;
  const fakt = jetzt.aus[0] || null;
  const naechste = leitstandRechnen(daten, faelle, heute, "naechste");
  const h = naechste ? heldSatz(naechste) : null;
  if (!h || h.basis == null || !(h.basis > 0)) return { fakt, prognose: null };
  const g = fakt ? naechste.aus.find((a) => a.regel === fakt.regel) : null;
  return {
    fakt,
    prognose: {
      basis: h.basis,
      ...(einFensterAn() ? { zeitraum: wochenTage(naechste.fenster.montag) } : {}),   // PLAN 1222 : la semaine de ce chiffre, écrite à côté (ce n'est PAS la semaine en cours)
      luecke: h.luecke,
      eng: h.eng ? { label: h.eng.label, verlust: h.eng.verlust } : null,
      gleich: g && g.stunden != null && g.stunden > 0 ? { stunden: g.stunden, stundenArt: g.stundenArt } : null,
    },
  };
}
